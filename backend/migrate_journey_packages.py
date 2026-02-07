
import os
import django
import json
import time

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from apps.api.models import SiteContent

def migrate_packages():
    try:
        content_obj = SiteContent.objects.get(key='main')
        data = content_obj.content
        journey = data.get('journey', {})

        # Check if migration is needed
        if 'packages' in journey and isinstance(journey['packages'], list) and len(journey['packages']) > 0:
            print("Packages array already exists and is not empty.")
            # We can continue to check for legacy fields if we want to merge them, 
            # but usually we don't want to duplicate.
            # strict check:
            # return 
        
        packages = journey.get('packages', [])
        
        # Define legacy packages to migrate
        legacy_packages = [
            {
                'title_key': 'package3Title',
                'desc_key': 'package3Desc',
                'image_key': 'package3Image', # Peak image
                'image2_key': 'idealTimeImage3', # Ideal time image
                'default_title': '3 Days Munnar Escape'
            },
            {
                'title_key': 'package4Title',
                'desc_key': 'package4Desc',
                'image_key': 'package4Image',
                'image2_key': 'idealTimeImage4',
                'default_title': '4 Days Tea Trail'
            },
            {
                'title_key': 'package5Title',
                'desc_key': 'package5Desc',
                'image_key': 'package5Image',
                'image2_key': 'idealTimeImage5',
                'default_title': '5 Days Nature Walk'
            }
        ]

        migrated_count = 0
        current_time = int(time.time() * 1000)

        for i, pkg_def in enumerate(legacy_packages):
            # Check if this package legacy data exists
            if pkg_def['title_key'] in journey or pkg_def['desc_key'] in journey:
                
                title = journey.get(pkg_def['title_key'], pkg_def['default_title'])
                desc = journey.get(pkg_def['desc_key'], '')
                image = journey.get(pkg_def['image_key'], '')
                image2 = journey.get(pkg_def['image2_key'], '')
                
                # Create new package object
                new_pkg = {
                    'id': current_time + i,
                    'title': title,
                    'desc': desc,
                    'image': image,
                    'image2': image2,
                    'spots': [] 
                }

                # Avoid duplicates
                if not any(p.get('title') == title for p in packages):
                    packages.append(new_pkg)
                    migrated_count += 1
                    print(f"Migrated {title}")
        
        if migrated_count > 0:
            journey['packages'] = packages
            data['journey'] = journey
            content_obj.content = data
            content_obj.save()
            print(f"Successfully migrated {migrated_count} packages.")
        else:
            print("No legacy packages found to migrate (or already migrated).")

    except SiteContent.DoesNotExist:
        print("SiteContent 'main' not found. Creating default structure.")
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == '__main__':
    migrate_packages()
