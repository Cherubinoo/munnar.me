"""
Django management command to create an admin user.
Usage: python manage.py create_admin
"""
from django.core.management.base import BaseCommand
from apps.api.models import User


class Command(BaseCommand):
    help = 'Creates an admin user with specified email and password'

    def handle(self, *args, **options):
        admin_email = 'admin@munnar.me'
        admin_password = 'admin123'
        admin_name = 'Admin'
        
        self.stdout.write('Creating admin user...\n')
        
        # Check if admin user already exists
        try:
            admin = User.objects.get(email=admin_email)
            # Update existing user
            admin.set_password(admin_password)
            admin.name = admin_name
            admin.role = 'admin'
            admin.is_active = True
            admin.provider = 'email'
            admin.save()
            self.stdout.write(self.style.SUCCESS(f'Admin user updated: {admin_email}'))
            self.stdout.write(self.style.SUCCESS(f'   Password has been set'))
            self.stdout.write(self.style.SUCCESS(f'   Role: {admin.role}'))
        except User.DoesNotExist:
            # Create new admin user
            admin = User.objects.create(
                email=admin_email,
                name=admin_name,
                provider='email',
                role='admin',
                is_active=True,
                avatar='https://via.placeholder.com/150'
            )
            admin.set_password(admin_password)
            admin.save()
            self.stdout.write(self.style.SUCCESS(f'Admin user created: {admin_email}'))
            self.stdout.write(self.style.SUCCESS(f'   Password: {admin_password}'))
            self.stdout.write(self.style.SUCCESS(f'   Role: {admin.role}'))
        
        self.stdout.write('\nAdmin credentials:')
        self.stdout.write(f'   Email: {admin_email}')
        self.stdout.write(f'   Password: {admin_password}')
        self.stdout.write('\nYou can now login with these credentials at:')
        self.stdout.write('   - Frontend: http://localhost:3000')
        self.stdout.write('   - API: http://localhost:8000/api/users/')

