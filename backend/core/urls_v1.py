"""
API Version 1 URLs
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.api.views import (
    UserViewSet, SpotViewSet, JourneyViewSet, ReviewViewSet, SpotStoryViewSet, 
    site_content, site_content_section,
    HomePageViewSet, ServicesPageViewSet, JourneyPageViewSet, 
    DesignTrailPageViewSet, StoriesPageViewSet, OurStoryPageViewSet, CommunityPageViewSet,
    SiteSettingsViewSet, maintenance_check
)
from apps.api.health import health_check, health_db, health_cache, health_full
from apps.api.upload_views import upload_image, upload_multiple_images
try:
    from apps.api.analytics_views import api_analytics, api_endpoint_stats
except ImportError:
    # Analytics views may not be available if migrations haven't run
    def api_analytics(request):
        from rest_framework.response import Response
        return Response({'error': 'Analytics not available. Please run migrations.'}, status=503)
    def api_endpoint_stats(request, endpoint_path=None):
        from rest_framework.response import Response
        return Response({'error': 'Analytics not available. Please run migrations.'}, status=503)

try:
    from apps.api.campaign_views import EmailCampaignViewSet
    CAMPAIGNS_AVAILABLE = True
except ImportError:
    CAMPAIGNS_AVAILABLE = False

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'spots', SpotViewSet, basename='spot')
router.register(r'journeys', JourneyViewSet, basename='journey')
router.register(r'reviews', ReviewViewSet, basename='review')
router.register(r'stories', SpotStoryViewSet, basename='story')

# Content Routes
router.register(r'content/home', HomePageViewSet, basename='content-home')
router.register(r'content/services', ServicesPageViewSet, basename='content-services')
router.register(r'content/journey', JourneyPageViewSet, basename='content-journey')
router.register(r'content/design-trail', DesignTrailPageViewSet, basename='content-design-trail')
router.register(r'content/stories', StoriesPageViewSet, basename='content-stories')
router.register(r'content/our-story', OurStoryPageViewSet, basename='content-our-story')
router.register(r'content/community', CommunityPageViewSet, basename='content-community')
router.register(r'settings', SiteSettingsViewSet, basename='site-settings')

# Email Campaign Routes (only if available)
if CAMPAIGNS_AVAILABLE:
    router.register(r'campaigns', EmailCampaignViewSet, basename='email-campaign')

urlpatterns = [
    path('', include(router.urls)),
    # Legacy paths kept for backward compatibility during migration
    path('legacy-content/', site_content, name='site-content'),
    path('legacy-content/<str:section>/', site_content_section, name='site-content-section'),
    # Maintenance check endpoint
    path('maintenance-check/', maintenance_check, name='maintenance-check'),
    # Health check endpoints
    path('health/', health_check, name='health-check'),
    path('health/db/', health_db, name='health-db'),
    path('health/cache/', health_cache, name='health-cache'),
    path('health/full/', health_full, name='health-full'),
    # File upload endpoints
    path('upload/image/', upload_image, name='upload-image'),
    path('upload/images/', upload_multiple_images, name='upload-multiple-images'),
    # Analytics endpoints
    path('analytics/', api_analytics, name='api-analytics'),
    path('analytics/endpoint/<path:endpoint_path>/', api_endpoint_stats, name='api-endpoint-stats'),
]

