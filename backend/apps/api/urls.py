from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, SpotViewSet, JourneyViewSet, ReviewViewSet, SpotStoryViewSet, 
    site_content, site_content_section,
    HomePageViewSet, ServicesPageViewSet, JourneyPageViewSet, 
    DesignTrailPageViewSet, StoriesPageViewSet, OurStoryPageViewSet, CommunityPageViewSet
)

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

urlpatterns = [
    path('', include(router.urls)),
    # Legacy paths kept for backward compatibility during migration
    path('legacy-content/', site_content, name='site-content'),
    path('legacy-content/<str:section>/', site_content_section, name='site-content-section'),
]

