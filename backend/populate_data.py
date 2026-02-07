import os
import sys
import django
import random

# Add project root to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.api.models import (
    Spot, SpotStory, User, Review, HomePage, ServicesPage, JourneyPage,
    JourneyPackage, DesignTrailPage, StoriesPage, OurStoryPage, CommunityPage
)

# Images available in frontend/public/spots
# We assume these are accessible via /spots/filename.jpg
IMAGES = ['/spots/ideal.jpg', '/spots/peak.jpg']

def get_random_image():
    return random.choice(IMAGES)

def run():
    print("Starting data population...")

    # 1. Ensure at least one Spot exists
    print("Ensuring spots exist...")
    spot, created = Spot.objects.get_or_create(
        name="Munnar Tea Gardens",
        defaults={
            'description': "Beautiful tea plantations in the heart of Munnar.",
            'category': "Nature",
            'ideal_time': "Morning",
            'rush_hour': "10 AM - 12 PM",
            'entry_fee': 100,
            'image': get_random_image()
        }
    )
    
    # Update all spots with our images
    for s in Spot.objects.all():
        if not s.image or s.image not in IMAGES:
            s.image = get_random_image()
            s.save()
            print(f"Updated Spot: {s.name}")

    # 2. Add Temp Stories
    print("Creating temp stories...")
    # Clean up existing temp-like stories if needed? No, user said add.
    
    titles = [
        "The Misty Morning",
        "Hidden Waterfall Trek",
        "Sunset at the Peak",
        "Tea Tasting Adventure",
        "Wildlife Encounter",
        "Rainy Day Drive",
        "Campfire Nights"
    ]
    
    # Create stories for the spot(s)
    all_spots = list(Spot.objects.all())
    
    for i, title in enumerate(titles):
        # Check if story already exists to avoid duplicates on re-run
        if not SpotStory.objects.filter(title=title).exists():
            target_spot = random.choice(all_spots)
            SpotStory.objects.create(
                spot=target_spot,
                title=title,
                story_text=f"This is a story about {title}. The experience was surreal. We woke up early and hiked to the point where the clouds touched the ground. The tea gardens looked like a green carpet laid out just for us. It is a memory we will cherish forever.",
                time_of_day="Morning" if i % 2 == 0 else "Evening",
                image=get_random_image()
            )
            print(f"Created Story: {title}")
        else:
            print(f"Story already exists: {title}")

    # 3. Update Pages
    print("Updating page content images...")
    
    # Home Page
    print("- Home Page")
    home_page, _ = HomePage.objects.get_or_create()
    home_page.banner_image = get_random_image()
    home_page.save()
    
    # Design Trail
    print("- Design Trail Page")
    dt_page, _ = DesignTrailPage.objects.get_or_create(defaults={'title': 'Design Your Trail'})
    dt_page.header_image = get_random_image()
    dt_page.save()
    
    # Stories Page
    print("- Stories Page")
    st_page, _ = StoriesPage.objects.get_or_create(defaults={'title': 'Explore Stories'})
    st_page.header_image = get_random_image()
    st_page.save()

    # Community Page
    print("- Community Page")
    cm_page, _ = CommunityPage.objects.get_or_create(defaults={'title': 'Community Journeys'})
    cm_page.header_image = get_random_image()
    cm_page.save()
    
    # Our Story Page
    print("- Our Story Page")
    os_page, _ = OurStoryPage.objects.get_or_create(defaults={'title': 'Our Story'})
    os_page.founder_image = get_random_image()
    os_page.team_image = get_random_image()
    os_page.save()

    # Journey Packages
    print("Updating Journey Packages...")
    packages = JourneyPackage.objects.all()
    if not packages.exists():
        # Create a temp package
        jp_page, _ = JourneyPage.objects.get_or_create() # Ensure page exists
        JourneyPackage.objects.create(
            page=jp_page,
            title="Weekend Getaway",
            desc="A quick escape to the hills.",
            image=get_random_image(),
            image2=get_random_image()
        )
        print("Created temp Journey Package")
    else:
        for jp in packages:
            jp.image = get_random_image()
            jp.image2 = get_random_image()
            jp.save()
            print(f"Updated Package: {jp.title}")

    # Reviews
    print("Updating Reviews...")
    reviews = Review.objects.all()
    if not reviews.exists():
        user, _ = User.objects.get_or_create(name="Demo User", defaults={'email': "demo@example.com"})
        Review.objects.create(
            user=user,
            reviewer_name="Sarah J.",
            tour_type="Solo Trip",
            verdict="Must Visit",
            detail="Incredible experience. The guide was amazing and the views were breathtaking.",
            image=get_random_image()
        )
        print("Created temp Review")
    else:
        for r in reviews:
            r.image = get_random_image()
            r.save()
            print(f"Updated Review by {r.reviewer_name}")

    print("Data population complete!")

if __name__ == "__main__":
    run()
