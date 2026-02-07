"""
Django management command to seed the database with initial data.
Usage: python manage.py seed_data
"""
from django.core.management.base import BaseCommand
from apps.api.models import User, Spot


class Command(BaseCommand):
    help = 'Seeds the database with initial spots and admin user'

    def handle(self, *args, **options):
        self.stdout.write('🌱 Starting database seeding...\n')
        
        # Seed Spots
        spots_data = [
            {'name': 'Cheeyappara Falls', 'ideal_time': 'Morning', 'image': '/spots/cheeyappara.jpg', 
             'latitude': 10.02, 'longitude': 76.95, 'description': 'Cascading waterfalls on the way to Munnar.',
             'rush_hour': '10 AM - 4 PM', 'category': 'Waterfall', 'entry_fee': 0},
            {'name': 'Valara Falls', 'ideal_time': 'Morning', 'image': '/spots/valara.jpg',
             'latitude': 10.03, 'longitude': 76.96, 'description': 'Thundering white beauty amidst lush greenery.',
             'rush_hour': '11 AM - 5 PM', 'category': 'Waterfall', 'entry_fee': 0},
            {'name': 'Tea Museum', 'ideal_time': 'Late Morning', 'image': '/spots/tea-museum.jpg',
             'latitude': 10.0912, 'longitude': 77.0601, 'description': 'Learn about tea processing history.',
             'rush_hour': '11 AM - 3 PM', 'category': 'Heritage', 'entry_fee': 125},
            {'name': 'Rose Garden', 'ideal_time': 'Morning', 'image': '/spots/rose-garden.jpg',
             'latitude': 10.08, 'longitude': 77.06, 'description': 'Blooming colorful flora with varieties of roses.',
             'rush_hour': '2 PM - 5 PM', 'category': 'Garden', 'entry_fee': 50},
            {'name': 'Photo Point', 'ideal_time': 'Lunch', 'image': '/spots/photo-point.jpg',
             'latitude': 10.10, 'longitude': 77.07, 'description': 'Iconic tea garden backdrop for photography.',
             'rush_hour': '12 PM - 4 PM', 'category': 'Viewpoint', 'entry_fee': 0},
            {'name': 'Mattupetty Dam', 'ideal_time': 'Early Afternoon', 'image': '/spots/mattupetty.jpg',
             'latitude': 10.1068, 'longitude': 77.1235, 'description': 'Boating and scenic views of the reservoir.',
             'rush_hour': '11 AM - 4 PM', 'category': 'Dam', 'entry_fee': 30},
            {'name': 'Echo Point', 'ideal_time': 'Afternoon', 'image': '/spots/echo-point.jpg',
             'latitude': 10.1215, 'longitude': 77.1610, 'description': 'Natural echo phenomenon surrounded by hills.',
             'rush_hour': '1 PM - 5 PM', 'category': 'Viewpoint', 'entry_fee': 20},
            {'name': 'Kundala Lake', 'ideal_time': 'Late Afternoon', 'image': '/spots/kundala.jpg',
             'latitude': 10.1212, 'longitude': 77.1691, 'description': 'Shikara boat rides in serene lake.',
             'rush_hour': '3 PM - 5 PM', 'category': 'Lake', 'entry_fee': 50},
            {'name': 'Top Station', 'ideal_time': 'Sunrise', 'image': '/spots/top-station.jpg',
             'latitude': 10.1264, 'longitude': 77.2466, 'description': 'Peak views above clouds at Kerala-TN border.',
             'rush_hour': '10 AM - 2 PM', 'category': 'Viewpoint', 'entry_fee': 0},
            {'name': 'Eravikulam National Park', 'ideal_time': 'Early Morning', 'image': '/spots/eravikulam.jpg',
             'latitude': 10.2190, 'longitude': 77.0891, 'description': 'Home of the endangered Nilgiri Tahr.',
             'rush_hour': '9 AM - 1 PM', 'category': 'Wildlife', 'entry_fee': 220},
            {'name': 'Pothamedu Viewpoint', 'ideal_time': 'Sunset', 'image': '/spots/pothamedu.jpg',
             'latitude': 10.0754, 'longitude': 77.0544, 'description': 'Breathtaking sunset over tea plantations.',
             'rush_hour': '5 PM - 7 PM', 'category': 'Viewpoint', 'entry_fee': 0},
            {'name': 'Attukad Falls', 'ideal_time': 'Evening', 'image': '/spots/attukad.jpg',
             'latitude': 10.05, 'longitude': 77.04, 'description': 'Hidden gem with crystal clear water.',
             'rush_hour': '2 PM - 5 PM', 'category': 'Waterfall', 'entry_fee': 0},
        ]
        
        spots_created = 0
        for spot_data in spots_data:
            spot, created = Spot.objects.get_or_create(
                name=spot_data['name'],
                defaults=spot_data
            )
            if created:
                spots_created += 1
                self.stdout.write(f'  ✓ Created spot: {spot.name}')
            else:
                self.stdout.write(f'  - Spot already exists: {spot.name}')
        
        self.stdout.write(self.style.SUCCESS(f'\n✅ {spots_created} new spots created ({len(spots_data) - spots_created} already existed)'))
        
        # Create Admin User
        admin_email = 'admin@munnar.me'
        admin, created = User.objects.get_or_create(
            email=admin_email,
            defaults={
                'name': 'Admin User',
                'phone': '+919876543210',
                'avatar': 'https://via.placeholder.com/150',
                'provider': 'email',
                'role': 'admin',
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(self.style.SUCCESS(f'✅ Admin user created: {admin_email}'))
        else:
            # Ensure existing user is admin
            if admin.role != 'admin':
                admin.role = 'admin'
                admin.save()
                self.stdout.write(f'  ⬆️ Updated {admin_email} to admin role')
            else:
                self.stdout.write(f'  - Admin user already exists: {admin_email}')
        
        self.stdout.write(self.style.SUCCESS('\n🎉 Database seeding complete!'))
        self.stdout.write('\nYou can now:')
        self.stdout.write('  1. Run: python manage.py runserver')
        self.stdout.write('  2. Access admin panel: http://localhost:8000/admin/')
        self.stdout.write('  3. Create superuser: python manage.py createsuperuser')
