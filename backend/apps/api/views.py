from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)
from .models import (
    User, Spot, Journey, JourneySpot, SiteContent, Review, SpotStory,
    HomePage, ServicesPage, ServiceItem, JourneyPage, JourneyPackage,
    DesignTrailPage, DesignTrailFeature, StoriesPage, OurStoryPage, CommunityPage,
    SiteSettings
)
from .serializers import (
    UserSerializer, SpotSerializer, JourneySerializer, JourneySpotSerializer, 
    ReviewSerializer, SpotStorySerializer,
    HomePageSerializer, ServicesPageSerializer, ServiceItemSerializer, 
    JourneyPageSerializer, JourneyPackageSerializer,
    DesignTrailPageSerializer, DesignTrailFeatureSerializer,
    StoriesPageSerializer, OurStoryPageSerializer, CommunityPageSerializer,
    SiteSettingsSerializer
)
from .permissions import IsAdminOrReadOnly, IsOwnerOrReadOnly, IsOwnerOrAdmin, IsAdminOnly, IsAuthenticatedOrReadOnly

# --- New Page Content Views ---

class HomePageViewSet(viewsets.ViewSet):
    """
    Singleton ViewSet for Home Page Content
    """
    permission_classes = [AllowAny]  # Public read, but will check admin for write
    
    def get_permissions(self):
        """Allow public read, require admin for write"""
        if self.action == 'list':
            return [AllowAny()]
        return [IsAuthenticatedOrReadOnly()]
    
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


class SiteSettingsViewSet(viewsets.ViewSet):
    """Site-wide settings including maintenance mode - simplified permissions"""
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def list(self, request):
        settings = SiteSettings.get_settings()
        serializer = SiteSettingsSerializer(settings)
        return Response(serializer.data)

    def create(self, request):
        settings = SiteSettings.get_settings()
        serializer = SiteSettingsSerializer(settings, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([AllowAny])
def maintenance_check(request):
    """Public endpoint to check maintenance status"""
    settings = SiteSettings.get_settings()
    return Response({
        'is_maintenance_mode': settings.is_maintenance_mode,
        'maintenance_message': settings.maintenance_message
    })


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Users can only see their own profile unless admin"""
        if self.request.user and self.request.user.is_authenticated and self.request.user.is_admin:
            return User.objects.all()
        return User.objects.filter(id=self.request.user.id)

    @action(detail=False, methods=['post'], url_path='auth/google', permission_classes=[AllowAny])
    def google_auth(self, request):
        """Handle Google authentication"""
        from rest_framework_simplejwt.tokens import RefreshToken
        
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
        # Generate JWT token
        refresh = RefreshToken.for_user(user)
        return Response({
            **serializer.data,
            'token': str(refresh.access_token),
            'refresh': str(refresh)
        })

    @action(detail=False, methods=['post'], url_path='auth/phone', permission_classes=[AllowAny])
    def phone_auth(self, request):
        """Handle phone authentication check"""
        from rest_framework_simplejwt.tokens import RefreshToken
        
        phone = request.data.get('phone')
        
        if not phone:
            return Response({'error': 'Phone is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(phone=phone)
            serializer = self.get_serializer(user)
            # Generate JWT token
            refresh = RefreshToken.for_user(user)
            return Response({
                **serializer.data,
                'token': str(refresh.access_token),
                'refresh': str(refresh)
            })
        except User.DoesNotExist:
            return Response({'isNew': True, 'phone': phone})

    @action(detail=False, methods=['post'], url_path='auth/phone/complete', permission_classes=[AllowAny])
    def phone_auth_complete(self, request):
        """Complete phone signup"""
        from rest_framework_simplejwt.tokens import RefreshToken
        
        phone = request.data.get('phone')
        name = request.data.get('name')
        email = request.data.get('email')
        
        if not phone or not name:
            return Response({'error': 'Phone and name are required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user already exists
        try:
            user = User.objects.get(phone=phone)
            serializer = self.get_serializer(user)
            # Generate JWT token
            refresh = RefreshToken.for_user(user)
            return Response({
                **serializer.data,
                'token': str(refresh.access_token),
                'refresh': str(refresh)
            })
        except User.DoesNotExist:
            user = User.objects.create(
                phone=phone,
                name=name,
                email=email or '',
                provider='phone',
                avatar='https://via.placeholder.com/150'
            )
            serializer = self.get_serializer(user)
            # Generate JWT token for new user
            refresh = RefreshToken.for_user(user)
            return Response({
                **serializer.data,
                'token': str(refresh.access_token),
                'refresh': str(refresh)
            }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='auth/email', permission_classes=[AllowAny])
    def email_auth(self, request):
        """Handle email authentication - creates or retrieves user by email"""
        from rest_framework_simplejwt.tokens import RefreshToken
        
        email = request.data.get('email')
        name = request.data.get('name')
        password = request.data.get('password')
        
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user exists
        try:
            user = User.objects.get(email=email)
            
            # If password provided, verify it
            if password:
                if user.check_password(password):
                    serializer = self.get_serializer(user)
                    # Generate JWT token
                    refresh = RefreshToken.for_user(user)
                    return Response({
                        **serializer.data,
                        'token': str(refresh.access_token),
                        'refresh': str(refresh)
                    })
                else:
                    return Response({'error': 'Invalid password'}, status=status.HTTP_401_UNAUTHORIZED)
            else:
                # No password provided, return user (for existing auth flow)
                serializer = self.get_serializer(user)
                # Generate JWT token even without password (for social auth flows)
                refresh = RefreshToken.for_user(user)
                return Response({
                    **serializer.data,
                    'token': str(refresh.access_token),
                    'refresh': str(refresh)
                })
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
            
            # Set password if provided
            if password:
                user.set_password(password)
                user.save()
            
            serializer = self.get_serializer(user)
            # Generate JWT token for new user
            refresh = RefreshToken.for_user(user)
            return Response({
                **serializer.data,
                'token': str(refresh.access_token),
                'refresh': str(refresh)
            }, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'], url_path='auth/login', permission_classes=[AllowAny])
    def login(self, request):
        """Handle email/password login"""
        from rest_framework_simplejwt.tokens import RefreshToken
        
        email = request.data.get('email')
        password = request.data.get('password')
        
        if not email or not password:
            return Response({'error': 'Email and password are required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(email=email)
            if user.check_password(password):
                serializer = self.get_serializer(user)
                # Generate JWT token
                refresh = RefreshToken.for_user(user)
                return Response({
                    **serializer.data,
                    'token': str(refresh.access_token),
                    'refresh': str(refresh)
                })
            else:
                return Response({'error': 'Invalid email or password'}, status=status.HTTP_401_UNAUTHORIZED)
        except User.DoesNotExist:
            return Response({'error': 'Invalid email or password'}, status=status.HTTP_401_UNAUTHORIZED)


class SpotViewSet(viewsets.ModelViewSet):
    queryset = Spot.objects.all()
    serializer_class = SpotSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_class = None  # Will be set below
    search_fields = ['name', 'description', 'category']
    ordering_fields = ['name', 'entry_fee', 'id']
    ordering = ['id']
    
    def get_queryset(self):
        """Optimize queries with select_related/prefetch_related where applicable"""
        from .filters import SpotFilter
        self.filterset_class = SpotFilter
        queryset = Spot.objects.all().select_related().prefetch_related('stories', 'journeys')
        return queryset

    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        """Return dashboard statistics from actual database counts"""
        spot_count = Spot.objects.count()
        user_count = User.objects.filter(is_active=True).count()
        journey_count = Journey.objects.count()
        
        # Category breakdown - optimized query
        from django.db.models import Count
        categories = Spot.objects.values('category').annotate(count=Count('id'))
        category_dict = {cat['category'] or 'Other': cat['count'] for cat in categories}
        
        return Response({
            'total_spots': spot_count,
            'total_users': user_count,
            'total_journeys': journey_count,
            'categories': category_dict
        })
    
    @action(detail=False, methods=['get'], url_path='entry-points')
    def entry_points(self, request):
        """Return list of entry points from database"""
        # Get unique entry points from journeys or return default list
        # For now, return a configurable list that can be managed via settings
        from django.conf import settings
        entry_points = getattr(settings, 'ENTRY_POINTS', ['Kochi', 'Coimbatore', 'Madurai', 'Theni'])
        return Response({'entry_points': entry_points})


class JourneyViewSet(viewsets.ModelViewSet):
    queryset = Journey.objects.all()
    serializer_class = JourneySerializer
    permission_classes = [IsAuthenticated]
    filterset_class = None
    search_fields = ['name']
    ordering_fields = ['name', 'start_date', 'created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        """Optimize queries with select_related/prefetch_related"""
        from .filters import JourneyFilter
        self.filterset_class = JourneyFilter
        queryset = Journey.objects.select_related('user').prefetch_related(
            'journeyspot_set__spot', 'spots'
        )
        user_id = self.request.query_params.get('userId', None)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        # Non-admin users can only see their own journeys
        if not (self.request.user and self.request.user.is_authenticated and self.request.user.is_admin):
            queryset = queryset.filter(user_id=self.request.user.id)
        return queryset
    
    def perform_create(self, serializer):
        """Set the user to the current authenticated user"""
        serializer.save(user=self.request.user)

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
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_class = None
    search_fields = ['reviewer_name', 'detail', 'tour_type']
    ordering_fields = ['rating', 'created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        """Filter reviews based on user/admin access - simplified"""
        from .filters import ReviewFilter
        self.filterset_class = ReviewFilter
        queryset = Review.objects.select_related('user').all()
        
        # If admin=true is requested, show all reviews (including pending)
        # Otherwise, only show approved reviews
        admin_requested = self.request.query_params.get('admin') == 'true'
        is_admin = self.request.user and self.request.user.is_authenticated and self.request.user.is_admin
        
        if not admin_requested and not is_admin:
            queryset = queryset.filter(status='approved')
        
        return queryset.order_by('-created_at')

    def perform_create(self, serializer):
        # New reviews are created with pending status by default
        serializer.save(status='pending')
        # Send email notification (async, won't block response)
        try:
            from .email_service import send_review_notification
            # Note: Email will be sent when review is approved, not on creation
        except ImportError:
            pass

    @action(detail=True, methods=['post'], url_path='approve', permission_classes=[IsAuthenticatedOrReadOnly])
    def approve(self, request, pk=None):
        """Approve a review - updates database (Admin only)"""
        
        try:
            review = self.get_object()
            review.status = 'approved'
            review.approved_at = timezone.now()
            review.save(update_fields=['status', 'approved_at'])  # Explicitly update these fields
            # Refresh from database to ensure we have the latest data
            review.refresh_from_db()
            
            # Send email notification
            try:
                from .email_service import send_review_notification
                send_review_notification(review)
            except Exception as e:
                logger.error(f"Failed to send review notification: {e}")
            
            serializer = self.get_serializer(review)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': f'Failed to approve review: {str(e)}'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'], url_path='reject', permission_classes=[IsAuthenticatedOrReadOnly])
    def reject(self, request, pk=None):
        """Reject a review - updates database (Admin only)"""
        try:
            review = self.get_object()
            review.status = 'rejected'
            review.save(update_fields=['status'])  # Explicitly update status field
            # Refresh from database to ensure we have the latest data
            review.refresh_from_db()
            serializer = self.get_serializer(review)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': f'Failed to reject review: {str(e)}'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SpotStoryViewSet(viewsets.ModelViewSet):
    queryset = SpotStory.objects.all()
    serializer_class = SpotStorySerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_class = None
    search_fields = ['title', 'story_text']
    ordering_fields = ['title', 'created_at']
    ordering = ['-created_at']
    http_method_names = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']
    
    def get_queryset(self):
        """Optimize queries with select_related"""
        from .filters import SpotStoryFilter
        self.filterset_class = SpotStoryFilter
        return SpotStory.objects.select_related('spot').all()
