from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .permissions import IsAuthenticatedOrReadOnly
from django.db.models import Count, Avg, Q
from django.utils import timezone
from datetime import timedelta
from .analytics_models import APIRequestLog, APIStats


@api_view(['GET'])
@permission_classes([IsAuthenticatedOrReadOnly])
def api_analytics(request):
    """
    Get API analytics data for graph visualization
    """
    # Get time range (default: last 7 days)
    days = int(request.query_params.get('days', 7))
    start_date = timezone.now() - timedelta(days=days)
    
    # Get logs for the time period
    logs = APIRequestLog.objects.filter(timestamp__gte=start_date)
    
    # Group by date and hour for time series
    time_series = []
    for i in range(days * 24):
        hour_start = start_date + timedelta(hours=i)
        hour_end = hour_start + timedelta(hours=1)
        hour_logs = logs.filter(timestamp__gte=hour_start, timestamp__lt=hour_end)
        
        avg_response = hour_logs.aggregate(Avg('duration_ms'))['duration_ms__avg']
        
        time_series.append({
            'timestamp': hour_start.isoformat(),
            'requests': hour_logs.count(),
            'errors': hour_logs.filter(status_code__gte=400).count(),
            'avg_response_time': round(avg_response, 2) if avg_response else 0
        })
    
    # Endpoint statistics
    endpoint_stats = logs.values('path').annotate(
        count=Count('id'),
        avg_time=Avg('duration_ms'),
        errors=Count('id', filter=Q(status_code__gte=400))
    ).order_by('-count')[:10]
    
    # Format endpoint stats
    endpoint_stats = [
        {
            'path': stat['path'],
            'count': stat['count'],
            'avg_time': round(stat['avg_time'], 2) if stat['avg_time'] else 0,
            'errors': stat['errors']
        }
        for stat in endpoint_stats
    ]
    
    # Status code distribution
    status_distribution = logs.values('status_code').annotate(
        count=Count('id')
    ).order_by('status_code')
    
    # Response time distribution
    response_times = {
        'fast': logs.filter(duration_ms__lt=100).count(),
        'medium': logs.filter(duration_ms__gte=100, duration_ms__lt=500).count(),
        'slow': logs.filter(duration_ms__gte=500).count()
    }
    
    # User activity
    user_activity = logs.values('user_id', 'user_email').annotate(
        request_count=Count('id')
    ).exclude(user_id__isnull=True).order_by('-request_count')[:10]
    
    return Response({
        'time_series': time_series,
        'endpoint_stats': endpoint_stats,
        'status_distribution': list(status_distribution),
        'response_times': response_times,
        'user_activity': list(user_activity),
        'summary': {
            'total_requests': logs.count(),
            'total_errors': logs.filter(status_code__gte=400).count(),
            'avg_response_time': round(logs.aggregate(Avg('duration_ms'))['duration_ms__avg'] or 0, 2),
            'unique_users': logs.exclude(user_id__isnull=True).values('user_id').distinct().count(),
            'unique_endpoints': logs.values('path').distinct().count()
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticatedOrReadOnly])
def api_endpoint_stats(request, endpoint_path=None):
    """
    Get detailed statistics for a specific endpoint
    """
    if endpoint_path:
        logs = APIRequestLog.objects.filter(path=endpoint_path)
    else:
        logs = APIRequestLog.objects.all()
    
    # Last 24 hours
    last_24h = timezone.now() - timedelta(hours=24)
    recent_logs = logs.filter(timestamp__gte=last_24h)
    
    return Response({
        'endpoint': endpoint_path or 'all',
        'total_requests': logs.count(),
        'last_24h_requests': recent_logs.count(),
        'avg_response_time': logs.aggregate(Avg('duration_ms'))['duration_ms__avg'] or 0,
        'error_rate': (logs.filter(status_code__gte=400).count() / logs.count() * 100) if logs.count() > 0 else 0,
        'status_codes': list(logs.values('status_code').annotate(count=Count('id')).order_by('status_code'))
    })

