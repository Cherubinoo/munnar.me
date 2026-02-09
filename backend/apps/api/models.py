from django.db import models
from django.core.validators import EmailValidator
from django.contrib.auth.hashers import make_password, check_password


class User(models.Model):
    PROVIDER_CHOICES = [
        ('google', 'Google'),
        ('phone', 'Phone'),
        ('email', 'Email'),
    ]
    
    ROLE_CHOICES = [
        ('user', 'User'),
        ('admin', 'Admin'),
    ]

    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True, validators=[EmailValidator()], null=True, blank=True)
    phone = models.CharField(max_length=20, unique=True, null=True, blank=True)
    password = models.CharField(max_length=128, blank=True, null=True)  # Hashed password
    avatar = models.URLField(max_length=500, blank=True, null=True)
    provider = models.CharField(max_length=20, choices=PROVIDER_CHOICES, default='email')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='user')
    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'users'
        ordering = ['-joined_at']

    def __str__(self):
        return self.name
    
    @property
    def is_admin(self):
        return self.role == 'admin'
    
    def set_password(self, raw_password):
        """Hash and set the password"""
        self.password = make_password(raw_password)
    
    def check_password(self, raw_password):
        """Check if the provided password matches"""
        if not self.password:
            return False
        return check_password(raw_password, self.password)


class Spot(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='spots/', blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, null=True)  # Fallback for external URLs
    category = models.CharField(max_length=100, blank=True, null=True)
    ideal_time = models.CharField(max_length=100, blank=True, null=True)  # e.g., 'Early Morning'
    rush_hour = models.CharField(max_length=100, blank=True, null=True)  # e.g., '10 AM - 2 PM'
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    entry_fee = models.IntegerField(default=0)
    
    @property
    def image_display(self):
        """Return image URL from either uploaded image or image_url field"""
        if self.image:
            return self.image.url
        return self.image_url or None

    class Meta:
        db_table = 'spots'
        ordering = ['id']

    def __str__(self):
        return self.name


class Journey(models.Model):
    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('ongoing', 'Ongoing'),
        ('completed', 'Completed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='journeys')
    name = models.CharField(max_length=255)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    spots = models.ManyToManyField(Spot, through='JourneySpot', related_name='journeys')

    class Meta:
        db_table = 'journeys'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.user.name}"


class JourneySpot(models.Model):
    journey = models.ForeignKey(Journey, on_delete=models.CASCADE)
    spot = models.ForeignKey(Spot, on_delete=models.CASCADE)
    order = models.IntegerField(default=0)
    is_visited = models.BooleanField(default=False)

    class Meta:
        db_table = 'journey_spots'
        ordering = ['order']
        unique_together = ['journey', 'spot']

    def __str__(self):
        return f"{self.journey.name} - {self.spot.name}"


class SiteContent(models.Model):
    """Stores site content for Content Management (pages, services, etc.)"""
    key = models.CharField(max_length=50, unique=True, primary_key=True)
    content = models.JSONField(default=dict)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'site_content'

    def __str__(self):
        return f"SiteContent: {self.key}"


class Review(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviews')
    reviewer_name = models.CharField(max_length=255)  # E.g. "Sarah J."
    tour_type = models.CharField(max_length=255, blank=True, null=True) # E.g. "3-Day Munnar Escape"
    verdict = models.CharField(max_length=100, blank=True, null=True) # E.g. "Must Do"
    detail = models.TextField()
    rating = models.IntegerField(default=5)
    image = models.URLField(max_length=500, blank=True, null=True) # Avatar or trip photo
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.reviewer_name} - {self.rating}*"
    
    @property
    def is_approved(self):
        return self.status == 'approved'


class SpotStory(models.Model):
    spot = models.ForeignKey(Spot, on_delete=models.CASCADE, related_name='stories')
    title = models.CharField(max_length=255)
    story_text = models.TextField()
    time_of_day = models.CharField(max_length=100, blank=True, null=True) # E.g. "Early Morning"
    specific_time = models.TimeField(blank=True, null=True) # E.g. 14:30:00
    image = models.ImageField(upload_to='stories/', blank=True, null=True) # Defaults to Spot image if empty
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'spot_stories'
        ordering = ['-created_at']

# --- New Content Models ---

class HomePage(models.Model):
    hero_title = models.CharField(max_length=255, default='munnar.me')
    hero_subtitle = models.CharField(max_length=255, default='Explore the beauty of Munnar')
    hero_button_text = models.CharField(max_length=50, default='Explore')
    banner_description = models.TextField(blank=True, null=True)
    banner_image = models.URLField(max_length=500, blank=True, null=True)
    
    class Meta:
        db_table = 'page_home'
        verbose_name_plural = 'Home Page'

    def __str__(self):
        return "Home Page Content"


class ServicesPage(models.Model):
    title = models.CharField(max_length=255, default='Know Our Services')
    description = models.TextField(default='We provide comprehensive travel assistance...')
    contact_email = models.EmailField(blank=True, null=True)
    contact_phone = models.CharField(max_length=50, blank=True, null=True)
    contact_address = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'page_services'
        verbose_name_plural = 'Services Page'

    def __str__(self):
        return "Services Page Content"


class ServiceItem(models.Model):
    page = models.ForeignKey(ServicesPage, on_delete=models.CASCADE, related_name='items')
    title = models.CharField(max_length=255)
    icon = models.CharField(max_length=50, default='⭐')
    desc = models.TextField()
    order = models.IntegerField(default=0)

    class Meta:
        db_table = 'page_service_items'
        ordering = ['order']

    def __str__(self):
        return self.title


class JourneyPage(models.Model):
    title = models.CharField(max_length=255, default='Your Journey')
    description = models.TextField(default='Plan your perfect trip to Munnar')
    timeline_title = models.CharField(max_length=255, default='Curate Your Journey')
    timeline_description = models.TextField(default='Mark your milestones. Watch the path unfold.')

    class Meta:
        db_table = 'page_journey'
        verbose_name_plural = 'Journey Page'

    def __str__(self):
        return "Journey Page Content"


class JourneyPackage(models.Model):
    page = models.ForeignKey(JourneyPage, on_delete=models.CASCADE, related_name='packages')
    title = models.CharField(max_length=255)
    desc = models.TextField(blank=True, null=True)
    image = models.URLField(max_length=500, blank=True, null=True)
    image2 = models.URLField(max_length=500, blank=True, null=True)
    spots = models.ManyToManyField(Spot, related_name='packages', blank=True)
    order = models.IntegerField(default=0)

    class Meta:
        db_table = 'page_journey_packages'
        ordering = ['order']

    def __str__(self):
        return self.title


class DesignTrailPage(models.Model):
    title = models.CharField(max_length=255, default='Design Your Trail')
    description = models.TextField(default='Craft a journey that resonates with your spirit.')
    header_image = models.URLField(max_length=500, blank=True, null=True)

    class Meta:
        db_table = 'page_design_trail'
        verbose_name_plural = 'Design Trail Page'

    def __str__(self):
        return "Design Trail Page Content"


class DesignTrailFeature(models.Model):
    page = models.ForeignKey(DesignTrailPage, on_delete=models.CASCADE, related_name='features')
    title = models.CharField(max_length=255)
    desc = models.TextField()
    icon = models.CharField(max_length=50, default='📍')
    order = models.IntegerField(default=0)

    class Meta:
        db_table = 'page_design_trail_features'
        ordering = ['order']

    def __str__(self):
        return self.title


class StoriesPage(models.Model):
    title = models.CharField(max_length=255, default='Explore Stories')
    description = models.TextField(default='Every spot has a story.')
    header_image = models.URLField(max_length=500, blank=True, null=True)

    class Meta:
        db_table = 'page_stories'
        verbose_name_plural = 'Stories Page'

    def __str__(self):
        return "Stories Page Content"


class OurStoryPage(models.Model):
    title = models.CharField(max_length=255, default='Our Story')
    subtitle = models.CharField(max_length=255, default='How it all began')
    main_text = models.TextField()
    mission_title = models.CharField(max_length=255, default='Our Mission')
    mission_text = models.TextField()
    founder_image = models.URLField(max_length=500, blank=True, null=True)
    team_image = models.URLField(max_length=500, blank=True, null=True)

    class Meta:
        db_table = 'page_our_story'
        verbose_name_plural = 'Our Story Page'

    def __str__(self):
        return "Our Story Page Content"


class CommunityPage(models.Model):
    title = models.CharField(max_length=255, default='Community Journeys')
    description = models.TextField(default='Trusted by thousands of travelers.')
    header_image = models.URLField(max_length=500, blank=True, null=True)

    class Meta:
        db_table = 'page_community'
        verbose_name_plural = 'Community Page'

    def __str__(self):
        return "Community Page Content"


class SiteSettings(models.Model):
    """Site-wide settings including maintenance mode"""
    is_maintenance_mode = models.BooleanField(default=False)
    maintenance_message = models.TextField(
        default='We are currently performing scheduled maintenance. Please check back soon.',
        blank=True
    )
    header_content = models.JSONField(default=dict, blank=True)  # For header customization
    footer_content = models.JSONField(default=dict, blank=True)  # For footer customization
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'site_settings'
        verbose_name_plural = 'Site Settings'

    def __str__(self):
        return "Site Settings"
    
    def save(self, *args, **kwargs):
        # Ensure only one instance exists
        self.pk = 1
        super().save(*args, **kwargs)
    
    @classmethod
    def get_settings(cls):
        """Get or create the singleton settings instance"""
        obj, created = cls.objects.get_or_create(pk=1)
        return obj
