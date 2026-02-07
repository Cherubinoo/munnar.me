"""
Django management command to seed initial site content.
This creates/updates the SiteContent with real content matching the webpage.
"""
from django.core.management.base import BaseCommand
from apps.api.models import SiteContent


class Command(BaseCommand):
    help = 'Seed initial site content for all sections'

    def handle(self, *args, **options):
        content_data = {
            'home': {
                'heroTitle': 'munnar.me',
                'heroSubtitle': 'Explore the beauty of Munnar',
                'heroButtonText': 'Explore',
                'bannerDescription': 'Discover the serene hills and tea gardens of Munnar',
                'bannerImage': '/frames/1.png'
            },
            'services': {
                'title': 'Know Our Services',
                'description': 'We provide comprehensive travel assistance to make your Munnar experience unforgettable.',
                'items': [
                    {'id': 1, 'title': '24/7 Live Support', 'icon': '🎧', 'desc': 'Always here to assist you, anytime, anywhere.'},
                    {'id': 2, 'title': 'Multi-lingual Support', 'icon': '🌐', 'desc': 'Communicating in your language for a seamless experience.'},
                    {'id': 3, 'title': 'Emergency Support', 'icon': '🆘', 'desc': 'Rapid response and assistance for any urgent situation.'},
                    {'id': 4, 'title': 'Local Insights', 'icon': '🏔️', 'desc': 'Deep knowledge about hidden gems and popular places.'},
                    {'id': 5, 'title': 'Authentic Shopping', 'icon': '🛍️', 'desc': 'Guide to the best authentic local products and souvenirs.'}
                ],
                'contact': {
                    'phone': '+91 9876543210',
                    'email': 'support@munnar.me',
                    'address': 'Munnar, Kerala, India'
                }
            },
            'journey': {
                'title': 'Your Journey',
                'description': 'Plan your perfect trip to Munnar',
                'timelineTitle': 'Curate Your Journey',
                'timelineDescription': 'Mark your milestones. Watch the path unfold.',
                'packages': []
            },
            'designTrail': {
                'title': 'Design Your Trail',
                'description': 'Craft a journey that resonates with your spirit. Select your dates, entry point, and the wonders you wish to witness.',
                'headerImage': '',
                'features': [
                    {'id': 1, 'title': 'Pick Your Spots', 'desc': 'Choose from 50+ destinations', 'icon': '📍'},
                    {'id': 2, 'title': 'Set Your Pace', 'desc': 'Morning, afternoon, or evening', 'icon': '⏰'},
                    {'id': 3, 'title': 'Get Directions', 'desc': 'Optimized route planning', 'icon': '🗺️'}
                ]
            },
            'stories': {
                'title': 'Explore Stories',
                'description': 'Every spot has a story. Discover the legends, the beauty, and the moments that await you.',
                'headerImage': ''
            },
            'ourStory': {
                'title': 'Our Story',
                'subtitle': 'How it all began',
                'mainText': "We started Munnar.me with a simple belief: the best journeys are the ones you create yourself. Born from a love for the misty hills of Kerala, we wanted to give travelers the power to escape the generic tour packages and find their own path through the Western Ghats. Whether it's a sunrise at Kolukkumalai or a quiet walk through the tea gardens, we're here to help you find it.",
                'missionTitle': 'Our Mission',
                'missionText': 'To help travelers discover the authentic beauty of Munnar through personalized experiences.',
                'founderImage': '',
                'teamImage': ''
            },
            'community': {
                'title': 'Community Journeys',
                'description': 'Trusted by thousands of travelers who found their own path.',
                'headerImage': ''
            }
        }

        # Create or Update Site Content
        site_content, created = SiteContent.objects.update_or_create(
            key='main',
            defaults={'content': content_data}
        )

        if created:
            self.stdout.write(self.style.SUCCESS('Successfully created site content'))
        else:
            self.stdout.write(self.style.SUCCESS('Successfully updated site content with real values'))
