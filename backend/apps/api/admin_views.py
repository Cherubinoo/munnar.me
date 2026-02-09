"""
Custom admin views for creating super users
"""
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from .models import User


@staff_member_required
def create_superuser_view(request):
    """Admin view for creating super users"""
    if request.method == 'POST':
        name = request.POST.get('name', '').strip()
        email = request.POST.get('email', '').strip()
        password = request.POST.get('password', '').strip()
        confirm_password = request.POST.get('confirm_password', '').strip()
        
        # Validation
        errors = []
        if not name:
            errors.append('Name is required')
        if not email:
            errors.append('Email is required')
        elif not '@' in email:
            errors.append('Invalid email format')
        if not password:
            errors.append('Password is required')
        elif len(password) < 8:
            errors.append('Password must be at least 8 characters long')
        if password != confirm_password:
            errors.append('Passwords do not match')
        
        if errors:
            for error in errors:
                messages.error(request, error)
        else:
            # Check if user already exists
            if User.objects.filter(email=email).exists():
                messages.error(request, f'User with email {email} already exists')
            else:
                # Create super user
                try:
                    user = User.objects.create(
                        name=name,
                        email=email,
                        provider='email',
                        role='admin',
                        is_active=True
                    )
                    user.set_password(password)
                    user.save()
                    messages.success(request, f'Super user "{name}" ({email}) created successfully!')
                    return redirect('admin:api_user_changelist')
                except Exception as e:
                    messages.error(request, f'Error creating user: {str(e)}')
    
    return render(request, 'admin/create_superuser.html', {
        'title': 'Create Super User',
        'opts': User._meta,
    })


@staff_member_required
@require_http_methods(["POST"])
def create_superuser_api(request):
    """API endpoint for creating super users (AJAX)"""
    import json
    try:
        data = json.loads(request.body)
        name = data.get('name', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        confirm_password = data.get('confirm_password', '').strip()
        
        # Validation
        if not name:
            return JsonResponse({'success': False, 'error': 'Name is required'}, status=400)
        if not email:
            return JsonResponse({'success': False, 'error': 'Email is required'}, status=400)
        if not password:
            return JsonResponse({'success': False, 'error': 'Password is required'}, status=400)
        if len(password) < 8:
            return JsonResponse({'success': False, 'error': 'Password must be at least 8 characters long'}, status=400)
        if password != confirm_password:
            return JsonResponse({'success': False, 'error': 'Passwords do not match'}, status=400)
        
        # Check if user already exists
        if User.objects.filter(email=email).exists():
            return JsonResponse({'success': False, 'error': f'User with email {email} already exists'}, status=400)
        
        # Create super user
        user = User.objects.create(
            name=name,
            email=email,
            provider='email',
            role='admin',
            is_active=True
        )
        user.set_password(password)
        user.save()
        
        return JsonResponse({
            'success': True,
            'message': f'Super user "{name}" ({email}) created successfully!',
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'role': user.role
            }
        })
    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'success': False, 'error': str(e)}, status=500)

