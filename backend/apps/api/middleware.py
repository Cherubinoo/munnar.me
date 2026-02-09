import time
import json
import logging
from django.utils.deprecation import MiddlewareMixin
from django.http import JsonResponse
from django.db import transaction
from .models import SiteSettings

logger = logging.getLogger(__name__)

# Try to import APIRequestLog, but don't fail if migrations haven't run
try:
    from .analytics_models import APIRequestLog
    ANALYTICS_ENABLED = True
except ImportError:
    ANALYTICS_ENABLED = False
    APIRequestLog = None


class RequestResponseLoggingMiddleware(MiddlewareMixin):
    """
    Middleware to log all API requests and responses with timing information
    """
    
    def process_request(self, request):
        """Store request start time"""
        request._start_time = time.time()
        return None
    
    def process_response(self, request, response):
        """Log request and response details"""
        if hasattr(request, '_start_time'):
            duration = time.time() - request._start_time
            
            # Only log API requests
            if request.path.startswith('/api/') and not request.path.startswith('/api/health'):
                duration_ms = round(duration * 1000, 2)
                user = request.user if hasattr(request, 'user') and request.user.is_authenticated else None
                
                log_data = {
                    'method': request.method,
                    'path': request.path,
                    'status_code': response.status_code,
                    'duration_ms': duration_ms,
                    'user': str(user) if user else 'anonymous',
                    'ip': self.get_client_ip(request),
                    'timestamp': time.time()
                }
                
                # Log to console
                logger.info(f"API Request: {log_data['method']} {log_data['path']} - {log_data['status_code']} - {log_data['duration_ms']}ms")
                
                # Store in database for analytics (async to avoid blocking)
                if ANALYTICS_ENABLED and APIRequestLog:
                    try:
                        # Get response body if it's JSON
                        response_body = None
                        if hasattr(response, 'data'):
                            try:
                                response_body = response.data
                            except:
                                pass
                        
                        # Get request body if available
                        # Use request.data (DRF's parsed data) instead of request.body to avoid stream reading issues
                        request_body = None
                        if hasattr(request, 'data') and request.data:
                            try:
                                # DRF provides parsed data as a dict/QueryDict
                                request_body = dict(request.data) if hasattr(request.data, '__iter__') and not isinstance(request.data, str) else request.data
                            except:
                                pass
                        
                        # Save log asynchronously (use transaction.on_commit for better performance)
                        def save_log():
                            APIRequestLog.objects.create(
                                method=request.method,
                                path=request.path[:500],  # Limit path length
                                status_code=response.status_code,
                                duration_ms=duration_ms,
                                user_id=user.id if user else None,
                                user_email=user.email if user and hasattr(user, 'email') else None,
                                ip_address=self.get_client_ip(request),
                                user_agent=request.META.get('HTTP_USER_AGENT', '')[:500],
                                request_body=request_body,
                                response_body=response_body
                            )
                        
                        # Use on_commit to avoid blocking the response
                        transaction.on_commit(save_log)
                    except Exception as e:
                        # Don't fail the request if logging fails
                        logger.error(f"Failed to log API request: {e}")
        
        return response
    
    def get_client_ip(self, request):
        """Get client IP address"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class MaintenanceModeMiddleware(MiddlewareMixin):
    """
    Middleware to check maintenance mode and block requests if enabled
    """
    
    def process_request(self, request):
        """Check if site is in maintenance mode"""
        # Allow admin and maintenance check endpoints
        if request.path.startswith('/admin/') or request.path == '/api/maintenance-check/':
            return None
        
        try:
            settings = SiteSettings.get_settings()
            if settings.is_maintenance_mode:
                # Allow API endpoints for admin users
                if request.path.startswith('/api/') and hasattr(request, 'user') and request.user.is_authenticated and request.user.is_admin:
                    return None
                
                # Return maintenance response
                return JsonResponse({
                    'error': 'maintenance_mode',
                    'message': settings.maintenance_message or 'Site is under maintenance. Please check back later.'
                }, status=503)
        except Exception:
            # If settings don't exist yet, continue normally
            pass
        
        return None

