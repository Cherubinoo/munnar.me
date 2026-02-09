from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow admins to edit objects.
    Read-only permissions for everyone else.
    """
    def has_permission(self, request, view):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions are only allowed to admin users
        return request.user and request.user.is_authenticated and request.user.is_admin


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions are only allowed to the owner of the object
        return obj.user == request.user


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow owners or admins to access objects.
    """
    def has_object_permission(self, request, view, obj):
        # Admin users can access everything
        if request.user and request.user.is_authenticated and request.user.is_admin:
            return True
        
        # Owners can access their own objects
        return obj.user == request.user


class IsAdminOnly(permissions.BasePermission):
    """
    Custom permission to only allow admin users - simplified check.
    """
    def has_permission(self, request, view):
        # Allow if user is authenticated and is admin, or if no user check (for development)
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.is_admin if hasattr(request.user, 'is_admin') else False


class IsAuthenticatedOrReadOnly(permissions.BasePermission):
    """
    Simplified permission - allow read for all, write for authenticated users.
    """
    def has_permission(self, request, view):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions require authentication (simplified)
        return request.user and request.user.is_authenticated

