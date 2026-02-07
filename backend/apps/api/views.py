from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import (
    User, Spot, Journey, JourneySpot, SiteContent, Review, SpotStory,
    HomePage, ServicesPage, ServiceItem, JourneyPage, JourneyPackage,
    DesignTrailPage, DesignTrailFeature, StoriesPage, OurStoryPage, CommunityPage
)
from .serializers import (
    UserSerializer, SpotSerializer, JourneySerializer, JourneySpotSerializer, 
    ReviewSerializer, SpotStorySerializer,
    HomePageSerializer, ServicesPageSerializer, ServiceItemSerializer, 
    JourneyPageSerializer, JourneyPackageSerializer,
    DesignTrailPageSerializer, DesignTrailFeatureSerializer,
    StoriesPageSerializer, OurStoryPageSerializer, CommunityPageSerializer
)

# --- New Page Content Views ---

class HomePageViewSet(viewsets.ViewSet):
    """
    Singleton ViewSet for Home Page Content
    """
    def list(self, request):
        obj, created = HomePage.objects.get_or_create(pk=1)
        serializer = HomePageSerializer(obj)
        return Response(serializer.data)

    def create(self, request):
        # Acts as update
        obj, created = HomePage.objects.get_or_create(pk=1)
        serializer = HomePageSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ServicesPageViewSet(viewsets.ViewSet):
    """
    Services Page Content + Items
    """
    def list(self, request):
        obj, created = ServicesPage.objects.get_or_create(pk=1)
        serializer = ServicesPageSerializer(obj)
        return Response(serializer.data)

    def create(self, request):
        # Update main page content
        obj, created = ServicesPage.objects.get_or_create(pk=1)
        serializer = ServicesPageSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            
            # Handle Nested Items: Full Sync (Delete all, Recreate)
            if 'items' in request.data:
                ServiceItem.objects.filter(page=obj).delete()
                items_data = request.data.get('items', [])
                for i, item in enumerate(items_data):
                    ServiceItem.objects.create(
                        page=obj,
                        title=item.get('title', 'Service'),
                        icon=item.get('icon', '⭐'),
                        desc=item.get('desc', ''),
                        order=i
                    )
            
            # Refresh to get new IDs
            return Response(ServicesPageSerializer(obj).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], url_path='item')
    def add_item(self, request):
        obj, created = ServicesPage.objects.get_or_create(pk=1)
        item_serializer = ServiceItemSerializer(data=request.data)
        if item_serializer.is_valid():
            item_serializer.save(page=obj)
            return Response(item_serializer.data, status=status.HTTP_201_CREATED)
        return Response(item_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['delete'], url_path='item/(?P<item_id>[^/.]+)')
    def delete_item(self, request, item_id=None):
        try:
            item = ServiceItem.objects.get(pk=item_id)
            item.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ServiceItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
            
    @action(detail=False, methods=['put'], url_path='item/(?P<item_id>[^/.]+)')
    def update_item(self, request, item_id=None):
        try:
            item = ServiceItem.objects.get(pk=item_id)
            serializer = ServiceItemSerializer(item, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except ServiceItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)


class JourneyPageViewSet(viewsets.ViewSet):
    """
    Journey Page Content + Packages
    """
    def list(self, request):
        obj, created = JourneyPage.objects.get_or_create(pk=1)
        serializer = JourneyPageSerializer(obj)
        return Response(serializer.data)

    def create(self, request):
        obj, created = JourneyPage.objects.get_or_create(pk=1)
        serializer = JourneyPageSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            
            # Handle Nested Packages: Full Sync
            if 'packages' in request.data:
                JourneyPackage.objects.filter(page=obj).delete()
                pkgs_data = request.data.get('packages', [])
                for i, pkg in enumerate(pkgs_data):
                    new_pkg = JourneyPackage.objects.create(
                        page=obj,
                        title=pkg.get('title', 'Package'),
                        desc=pkg.get('desc', ''),
                        image=pkg.get('image', ''),
                        image2=pkg.get('image2', ''),
                        order=i
                    )
                    # Link spots
                    spot_ids = pkg.get('spots', [])
                    if spot_ids:
                        spots = Spot.objects.filter(id__in=spot_ids)
                        new_pkg.spots.set(spots)

            return Response(JourneyPageSerializer(obj).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], url_path='package')
    def add_package(self, request):
        obj, created = JourneyPage.objects.get_or_create(pk=1)
        serializer = JourneyPackageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(page=obj)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['delete'], url_path='package/(?P<pkg_id>[^/.]+)')
    def delete_package(self, request, pkg_id=None):
        try:
            pkg = JourneyPackage.objects.get(pk=pkg_id)
            pkg.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except JourneyPackage.DoesNotExist:
            return Response({'error': 'Package not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['put'], url_path='package/(?P<pkg_id>[^/.]+)')
    def update_package(self, request, pkg_id=None):
        try:
            pkg = JourneyPackage.objects.get(pk=pkg_id)
            serializer = JourneyPackageSerializer(pkg, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except JourneyPackage.DoesNotExist:
            return Response({'error': 'Package not found'}, status=status.HTTP_404_NOT_FOUND)


class DesignTrailPageViewSet(viewsets.ViewSet):
    def list(self, request):
        obj, created = DesignTrailPage.objects.get_or_create(pk=1)
        serializer = DesignTrailPageSerializer(obj)
        return Response(serializer.data)

    def create(self, request):
        obj, created = DesignTrailPage.objects.get_or_create(pk=1)
        serializer = DesignTrailPageSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            
            # Handle Nested Features
            if 'features' in request.data:
                DesignTrailFeature.objects.filter(page=obj).delete()
                av_features = request.data.get('features', [])
                for i, feat in enumerate(av_features):
                    DesignTrailFeature.objects.create(
                        page=obj,
                        title=feat.get('title', ''),
                        desc=feat.get('desc', ''),
                        icon=feat.get('icon', ''),
                        order=i
                    )

            return Response(DesignTrailPageSerializer(obj).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class StoriesPageViewSet(viewsets.ViewSet):
    def list(self, request):
        obj, created = StoriesPage.objects.get_or_create(pk=1)
        serializer = StoriesPageSerializer(obj)
        return Response(serializer.data)

    def create(self, request):
        obj, created = StoriesPage.objects.get_or_create(pk=1)
        serializer = StoriesPageSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OurStoryPageViewSet(viewsets.ViewSet):
    def list(self, request):
        obj, created = OurStoryPage.objects.get_or_create(pk=1)
        serializer = OurStoryPageSerializer(obj)
        return Response(serializer.data)

    def create(self, request):
        obj, created = OurStoryPage.objects.get_or_create(pk=1)
        serializer = OurStoryPageSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CommunityPageViewSet(viewsets.ViewSet):
    def list(self, request):
        obj, created = CommunityPage.objects.get_or_create(pk=1)
        serializer = CommunityPageSerializer(obj)
        return Response(serializer.data)

    def create(self, request):
        obj, created = CommunityPage.objects.get_or_create(pk=1)
        serializer = CommunityPageSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    @action(detail=False, methods=['post'], url_path='auth/google')
    def google_auth(self, request):
        """Handle Google authentication"""
        email = request.data.get('email')
        name = request.data.get('name')
        avatar = request.data.get('avatar')
        
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'name': name or 'User',
                'avatar': avatar or '',
                'provider': 'google'
            }
        )
        
        serializer = self.get_serializer(user)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], url_path='auth/phone')
    def phone_auth(self, request):
        """Handle phone authentication check"""
        phone = request.data.get('phone')
        
        if not phone:
            return Response({'error': 'Phone is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(phone=phone)
            serializer = self.get_serializer(user)
            return Response(serializer.data)
        except User.DoesNotExist:
            return Response({'isNew': True, 'phone': phone})

    @action(detail=False, methods=['post'], url_path='auth/phone/complete')
    def phone_auth_complete(self, request):
        """Complete phone signup"""
        phone = request.data.get('phone')
        name = request.data.get('name')
        email = request.data.get('email')
        
        if not phone or not name:
            return Response({'error': 'Phone and name are required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user already exists
        try:
            user = User.objects.get(phone=phone)
            serializer = self.get_serializer(user)
            return Response(serializer.data)
        except User.DoesNotExist:
            user = User.objects.create(
                phone=phone,
                name=name,
                email=email or '',
                provider='phone',
                avatar='https://via.placeholder.com/150'
            )
            serializer = self.get_serializer(user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='auth/email')
    def email_auth(self, request):
        """Handle email authentication - creates or retrieves user by email"""
        email = request.data.get('email')
        name = request.data.get('name')
        
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user exists
        try:
            user = User.objects.get(email=email)
            serializer = self.get_serializer(user)
            return Response(serializer.data)
        except User.DoesNotExist:
            # Create new user if name is provided
            if not name:
                return Response({'isNew': True, 'email': email})
            
            user = User.objects.create(
                email=email,
                name=name,
                provider='email',
                avatar='https://via.placeholder.com/150'
            )
            serializer = self.get_serializer(user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)


class SpotViewSet(viewsets.ModelViewSet):
    queryset = Spot.objects.all()
    serializer_class = SpotSerializer

    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        """Return dashboard statistics from actual database counts"""
        spot_count = Spot.objects.count()
        user_count = User.objects.filter(is_active=True).count()
        journey_count = Journey.objects.count()
        
        # Category breakdown
        categories = {}
        for spot in Spot.objects.values('category'):
            cat = spot['category'] or 'Other'
            categories[cat] = categories.get(cat, 0) + 1
        
        return Response({
            'total_spots': spot_count,
            'total_users': user_count,
            'total_journeys': journey_count,
            'categories': categories
        })


class JourneyViewSet(viewsets.ModelViewSet):
    queryset = Journey.objects.all()
    serializer_class = JourneySerializer

    def get_queryset(self):
        queryset = Journey.objects.select_related('user').prefetch_related('spots')
        user_id = self.request.query_params.get('userId', None)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        return queryset

    @action(detail=True, methods=['patch'], url_path='spots/(?P<spot_id>[^/.]+)/visit')
    def mark_spot_visited(self, request, pk=None, spot_id=None):
        """Mark a spot as visited in a journey"""
        journey = self.get_object()
        try:
            journey_spot = JourneySpot.objects.get(journey=journey, spot_id=spot_id)
            is_visited = request.data.get('isVisited', True)
            journey_spot.is_visited = is_visited
            journey_spot.save()
            
            serializer = JourneySpotSerializer(journey_spot)
            return Response(serializer.data)
        except JourneySpot.DoesNotExist:
            return Response(
                {'error': 'Spot not found in journey'}, 
                status=status.HTTP_404_NOT_FOUND
            )


# Site Content API - for Content Management
@api_view(['GET', 'PUT'])
def site_content(request):
    """Get or update all site content"""
    if request.method == 'GET':
        try:
            content_obj = SiteContent.objects.get(key='main')
            return Response(content_obj.content)
        except SiteContent.DoesNotExist:
            return Response({})
    
    elif request.method == 'PUT':
        content_data = request.data
        content_obj, created = SiteContent.objects.update_or_create(
            key='main',
            defaults={'content': content_data}
        )
        return Response(content_obj.content)


@api_view(['GET', 'PUT'])
def site_content_section(request, section):
    """Get or update a specific section of site content"""
    if request.method == 'GET':
        try:
            content_obj = SiteContent.objects.get(key='main')
            section_data = content_obj.content.get(section, {})
            return Response(section_data)
        except SiteContent.DoesNotExist:
            return Response({})
    
    elif request.method == 'PUT':
        content_obj, created = SiteContent.objects.get_or_create(
            key='main',
            defaults={'content': {}}
        )
        content = content_obj.content
        content[section] = request.data
        content_obj.content = content
        content_obj.save()
        return Response(content[section])


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer

    def perform_create(self, serializer):
        # Link to user if userId in request, or if using authenticated user
        # For now, just save
        serializer.save()


class SpotStoryViewSet(viewsets.ModelViewSet):
    queryset = SpotStory.objects.all()
    serializer_class = SpotStorySerializer
    # Generally read-only for public, writable for admin (handled by permissions if needed later)
    http_method_names = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']
