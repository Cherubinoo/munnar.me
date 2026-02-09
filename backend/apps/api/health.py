from django.http import JsonResponse
from django.db import connection
from django.conf import settings
import time


def health_check(request):
    """Basic health check endpoint"""
    return JsonResponse({
        'status': 'healthy',
        'timestamp': time.time()
    })


def health_db(request):
    """Database connectivity check"""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        db_status = 'connected'
        db_error = None
    except Exception as e:
        db_status = 'disconnected'
        db_error = str(e)
    
    return JsonResponse({
        'status': 'healthy' if db_status == 'connected' else 'unhealthy',
        'database': db_status,
        'error': db_error,
        'timestamp': time.time()
    })


def health_cache(request):
    """Cache connectivity check - disabled for now"""
    return JsonResponse({
        'status': 'disabled',
        'cache': 'not_configured',
        'message': 'Caching is currently disabled',
        'timestamp': time.time()
    })


def health_full(request):
    """Comprehensive health check"""
    # Database check
    db_status = 'disconnected'
    db_error = None
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        db_status = 'connected'
    except Exception as e:
        db_error = str(e)
    
    # Overall status (cache removed)
    overall_status = 'healthy' if db_status == 'connected' else 'unhealthy'
    
    return JsonResponse({
        'status': overall_status,
        'database': db_status,
        'database_error': db_error,
        'cache': 'disabled',
        'timestamp': time.time(),
        'version': '1.0.0'
    })

