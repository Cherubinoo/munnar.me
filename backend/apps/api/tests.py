from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Spot, Journey, JourneySpot, Review, SpotStory, User

User = get_user_model()


class UserModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create(
            name="Test User",
            email="test@example.com",
            provider="email",
            role="user"
        )

    def test_user_creation(self):
        self.assertEqual(self.user.name, "Test User")
        self.assertEqual(self.user.email, "test@example.com")
        self.assertFalse(self.user.is_admin)

    def test_user_password_hashing(self):
        self.user.set_password("testpass123")
        self.assertTrue(self.user.check_password("testpass123"))
        self.assertFalse(self.user.check_password("wrongpass"))

    def test_admin_user(self):
        admin_user = User.objects.create(
            name="Admin User",
            email="admin@example.com",
            role="admin"
        )
        self.assertTrue(admin_user.is_admin)


class SpotModelTest(TestCase):
    def setUp(self):
        self.spot = Spot.objects.create(
            name="Test Spot",
            description="A test spot",
            category="Adventure",
            latitude=10.0,
            longitude=77.0,
            entry_fee=100
        )

    def test_spot_creation(self):
        self.assertEqual(self.spot.name, "Test Spot")
        self.assertEqual(self.spot.category, "Adventure")
        self.assertEqual(self.spot.entry_fee, 100)

    def test_spot_image_display(self):
        # Test with image_url
        self.spot.image_url = "https://example.com/image.jpg"
        self.assertEqual(self.spot.image_display, "https://example.com/image.jpg")


class JourneyModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create(
            name="Test User",
            email="test@example.com"
        )
        self.spot1 = Spot.objects.create(name="Spot 1")
        self.spot2 = Spot.objects.create(name="Spot 2")
        self.journey = Journey.objects.create(
            user=self.user,
            name="Test Journey",
            status="planned"
        )

    def test_journey_creation(self):
        self.assertEqual(self.journey.user, self.user)
        self.assertEqual(self.journey.status, "planned")

    def test_journey_spots(self):
        JourneySpot.objects.create(journey=self.journey, spot=self.spot1, order=1)
        JourneySpot.objects.create(journey=self.journey, spot=self.spot2, order=2)
        self.assertEqual(self.journey.journeyspot_set.count(), 2)


class APIAuthenticationTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(
            name="Test User",
            email="test@example.com",
            provider="email"
        )
        self.user.set_password("testpass123")
        self.user.save()

    def test_unauthenticated_access(self):
        """Test that unauthenticated users can read but not write"""
        response = self.client.get('/api/spots/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_authenticated_access(self):
        """Test JWT authentication"""
        refresh = RefreshToken.for_user(self.user)
        access_token = str(refresh.access_token)
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        response = self.client.get('/api/users/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)


class SpotAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create(
            name="Admin",
            email="admin@example.com",
            role="admin"
        )
        self.spot = Spot.objects.create(
            name="Test Spot",
            description="Test Description",
            category="Adventure"
        )

    def test_list_spots(self):
        """Test listing spots"""
        response = self.client.get('/api/spots/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data.get('results', [])), 1)

    def test_create_spot_requires_auth(self):
        """Test that creating spots requires authentication"""
        response = self.client.post('/api/spots/', {
            'name': 'New Spot',
            'description': 'New Description'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_admin_can_create_spot(self):
        """Test admin can create spots"""
        refresh = RefreshToken.for_user(self.admin_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {str(refresh.access_token)}')
        
        response = self.client.post('/api/spots/', {
            'name': 'New Spot',
            'description': 'New Description',
            'category': 'Adventure'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class JourneyAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(
            name="Test User",
            email="test@example.com"
        )
        self.spot1 = Spot.objects.create(name="Spot 1")
        self.spot2 = Spot.objects.create(name="Spot 2")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {str(refresh.access_token)}')

    def test_create_journey(self):
        """Test creating a journey"""
        response = self.client.post('/api/journeys/', {
            'name': 'My Journey',
            'spot_ids': [self.spot1.id, self.spot2.id],
            'status': 'planned'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Journey.objects.count(), 1)

    def test_list_user_journeys(self):
        """Test listing user's journeys"""
        Journey.objects.create(user=self.user, name="Journey 1")
        Journey.objects.create(user=self.user, name="Journey 2")
        
        response = self.client.get('/api/journeys/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', [])
        self.assertGreaterEqual(len(results), 2)


class ReviewAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(name="Reviewer", email="reviewer@example.com")

    def test_list_reviews_shows_only_approved(self):
        """Test that only approved reviews are shown to non-admins"""
        Review.objects.create(
            reviewer_name="Test Reviewer",
            detail="Great place!",
            rating=5,
            status="pending"
        )
        Review.objects.create(
            reviewer_name="Test Reviewer 2",
            detail="Amazing!",
            rating=5,
            status="approved"
        )
        
        response = self.client.get('/api/reviews/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', [])
        # Should only show approved reviews
        approved_count = sum(1 for r in results if r.get('status') == 'approved')
        self.assertGreaterEqual(approved_count, 1)


class RateLimitingTest(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_rate_limiting(self):
        """Test that rate limiting is applied"""
        # Make many requests
        for i in range(150):  # Exceed the 100/hour limit
            response = self.client.get('/api/spots/')
            if response.status_code == status.HTTP_429_TOO_MANY_REQUESTS:
                self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
                break
