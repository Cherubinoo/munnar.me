from django.core.management.base import BaseCommand
from apps.api.models import (
    SiteContent, Spot,
    HomePage, ServicesPage, ServiceItem,
    JourneyPage, JourneyPackage,
    DesignTrailPage, DesignTrailFeature,
    StoriesPage, OurStoryPage, CommunityPage
)

class Command(BaseCommand):
    help = 'Migrates data from legacy SiteContent JSON to new structured tables'

    def handle(self, *args, **kwargs):
        self.stdout.write('Starting migration...')
        
        try:
            content_obj = SiteContent.objects.get(key='main')
            data = content_obj.content
        except SiteContent.DoesNotExist:
            self.stdout.write(self.style.WARNING('No legacy content found.'))
            return

        # 1. Home Page
        if 'home' in data:
            home_data = data['home']
            HomePage.objects.update_or_create(
                pk=1,
                defaults={
                    'hero_title': home_data.get('heroTitle', 'munnar.me'),
                    'hero_subtitle': home_data.get('heroSubtitle', 'Explore the beauty of Munnar'),
                    'hero_button_text': home_data.get('heroButtonText', 'Explore'),
                    'banner_description': home_data.get('bannerDescription', ''),
                    'banner_image': home_data.get('bannerImage', '')
                }
            )
            self.stdout.write(self.style.SUCCESS('Migrated Home Page'))

        # 2. Services Page
        if 'services' in data:
            svc_data = data['services']
            contact = svc_data.get('contact', {})
            svc_page, _ = ServicesPage.objects.update_or_create(
                pk=1,
                defaults={
                    'title': svc_data.get('title', 'Know Our Services'),
                    'description': svc_data.get('description', ''),
                    'contact_email': contact.get('email', ''),
                    'contact_phone': contact.get('phone', ''),
                    'contact_address': contact.get('address', '')
                }
            )
            
            # Service Items
            ServiceItem.objects.all().delete() # Reset items for clean migration
            items = svc_data.get('items', [])
            for i, item in enumerate(items):
                ServiceItem.objects.create(
                    page=svc_page,
                    title=item.get('title', 'Service'),
                    icon=item.get('icon', '⭐'),
                    desc=item.get('desc', ''),
                    order=i
                )
            self.stdout.write(self.style.SUCCESS(f'Migrated Services Page with {len(items)} items'))

        # 3. Journey Page & Packages
        if 'journey' in data:
            j_data = data['journey']
            j_page, _ = JourneyPage.objects.update_or_create(
                pk=1,
                defaults={
                    'title': j_data.get('title', 'Your Journey'),
                    'description': j_data.get('description', ''),
                    'timeline_title': j_data.get('timelineTitle', ''),
                    'timeline_description': j_data.get('timelineDescription', '')
                }
            )

            # Journey Packages
            packages = j_data.get('packages', [])
            JourneyPackage.objects.all().delete() # Clean slate
            
            for i, pkg in enumerate(packages):
                new_pkg = JourneyPackage.objects.create(
                    page=j_page,
                    title=pkg.get('title', 'Package'),
                    desc=pkg.get('desc', ''),
                    image=pkg.get('image', ''),
                    image2=pkg.get('image2', ''),
                    order=i
                )
                
                # Link Spots
                spot_ids = pkg.get('spots', [])
                if spot_ids:
                    spots = Spot.objects.filter(id__in=spot_ids)
                    new_pkg.spots.set(spots)
            
            self.stdout.write(self.style.SUCCESS(f'Migrated Journey Page with {len(packages)} packages'))

        # 4. Design Trail
        if 'designTrail' in data:
            dt_data = data['designTrail']
            dt_page, _ = DesignTrailPage.objects.update_or_create(
                pk=1,
                defaults={
                    'title': dt_data.get('title', ''),
                    'description': dt_data.get('description', ''),
                    'header_image': dt_data.get('headerImage', '')
                }
            )
            
            DesignTrailFeature.objects.all().delete()
            features = dt_data.get('features', [])
            for i, feat in enumerate(features):
                DesignTrailFeature.objects.create(
                    page=dt_page,
                    title=feat.get('title', ''),
                    desc=feat.get('desc', ''),
                    icon=feat.get('icon', ''),
                    order=i
                )
            self.stdout.write(self.style.SUCCESS('Migrated Design Trail Page'))

        # 5. Other Pages
        if 'stories' in data:
            s_data = data['stories']
            StoriesPage.objects.update_or_create(
                pk=1,
                defaults={
                    'title': s_data.get('title', ''),
                    'description': s_data.get('description', ''),
                    'header_image': s_data.get('headerImage', '')
                }
            )
            
        if 'ourStory' in data:
            os_data = data['ourStory']
            OurStoryPage.objects.update_or_create(
                pk=1,
                defaults={
                    'title': os_data.get('title', ''),
                    'subtitle': os_data.get('subtitle', ''),
                    'main_text': os_data.get('mainText', ''),
                    'mission_title': os_data.get('missionTitle', ''),
                    'mission_text': os_data.get('missionText', ''),
                    'founder_image': os_data.get('founderImage', ''),
                    'team_image': os_data.get('teamImage', '')
                }
            )

        if 'community' in data:
            c_data = data['community']
            CommunityPage.objects.update_or_create(
                pk=1,
                defaults={
                    'title': c_data.get('title', ''),
                    'description': c_data.get('description', ''),
                    'header_image': c_data.get('headerImage', '')
                }
            )

        self.stdout.write(self.style.SUCCESS('Migration Completed Successfully'))
