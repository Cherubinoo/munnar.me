from django.db import models
from django.utils import timezone


class APIRequestLog(models.Model):
    """Model to store API request/response logs for analytics"""
    method = models.CharField(max_length=10)
    path = models.CharField(max_length=500)
    status_code = models.IntegerField()
    duration_ms = models.FloatField()
    user_id = models.IntegerField(null=True, blank=True)
    user_email = models.CharField(max_length=255, null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    request_body = models.JSONField(null=True, blank=True)
    response_body = models.JSONField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'api_request_logs'
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['-timestamp']),
            models.Index(fields=['path']),
            models.Index(fields=['status_code']),
            models.Index(fields=['user_id']),
        ]
    
    def __str__(self):
        return f"{self.method} {self.path} - {self.status_code} ({self.duration_ms}ms)"


class APIStats(models.Model):
    """Aggregated API statistics"""
    date = models.DateField(unique=True)
    total_requests = models.IntegerField(default=0)
    total_errors = models.IntegerField(default=0)
    avg_response_time = models.FloatField(default=0)
    unique_users = models.IntegerField(default=0)
    most_used_endpoint = models.CharField(max_length=500, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'api_stats'
        ordering = ['-date']
    
    def __str__(self):
        return f"Stats for {self.date}: {self.total_requests} requests"

