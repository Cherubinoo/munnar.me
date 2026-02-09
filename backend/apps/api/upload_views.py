from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from django.conf import settings
import os
import uuid
from PIL import Image


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_image(request):
    """
    Upload image endpoint
    Supports: JPEG, PNG, WebP
    Max size: 5MB
    Returns: URL of uploaded image
    """
    if 'image' not in request.FILES:
        return Response(
            {'error': 'No image file provided'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    image_file = request.FILES['image']
    
    # Validate file size (5MB max)
    if image_file.size > 5 * 1024 * 1024:
        return Response(
            {'error': 'File size exceeds 5MB limit'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Validate file type
    allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if image_file.content_type not in allowed_types:
        return Response(
            {'error': 'Invalid file type. Allowed: JPEG, PNG, WebP'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Generate unique filename
        file_ext = os.path.splitext(image_file.name)[1] or '.jpg'
        filename = f"{uuid.uuid4()}{file_ext}"
        filepath = f"uploads/{filename}"
        
        # Save file
        saved_path = default_storage.save(filepath, ContentFile(image_file.read()))
        file_url = default_storage.url(saved_path)
        
        # Optional: Create thumbnail
        if request.data.get('create_thumbnail', False):
            try:
                img = Image.open(default_storage.open(saved_path))
                img.thumbnail((150, 150), Image.Resampling.LANCZOS)
                thumb_filename = f"thumb_{filename}"
                thumb_path = f"uploads/thumbs/{thumb_filename}"
                img.save(default_storage.open(thumb_path, 'wb'))
                thumb_url = default_storage.url(thumb_path)
            except Exception as e:
                thumb_url = None
        
        return Response({
            'url': file_url,
            'filename': filename,
            'size': image_file.size,
            'content_type': image_file.content_type,
            'thumbnail_url': thumb_url if request.data.get('create_thumbnail', False) else None
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {'error': f'Failed to upload image: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_multiple_images(request):
    """
    Upload multiple images endpoint
    """
    if 'images' not in request.FILES:
        return Response(
            {'error': 'No image files provided'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    uploaded_files = []
    errors = []
    
    for image_file in request.FILES.getlist('images'):
        try:
            # Validate file size
            if image_file.size > 5 * 1024 * 1024:
                errors.append(f'{image_file.name}: File size exceeds 5MB')
                continue
            
            # Validate file type
            allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
            if image_file.content_type not in allowed_types:
                errors.append(f'{image_file.name}: Invalid file type')
                continue
            
            # Generate unique filename
            file_ext = os.path.splitext(image_file.name)[1] or '.jpg'
            filename = f"{uuid.uuid4()}{file_ext}"
            filepath = f"uploads/{filename}"
            
            # Save file
            saved_path = default_storage.save(filepath, ContentFile(image_file.read()))
            file_url = default_storage.url(saved_path)
            
            uploaded_files.append({
                'url': file_url,
                'filename': filename,
                'original_name': image_file.name,
                'size': image_file.size
            })
            
        except Exception as e:
            errors.append(f'{image_file.name}: {str(e)}')
    
    return Response({
        'uploaded': uploaded_files,
        'errors': errors,
        'success_count': len(uploaded_files),
        'error_count': len(errors)
    }, status=status.HTTP_201_CREATED if uploaded_files else status.HTTP_400_BAD_REQUEST)

