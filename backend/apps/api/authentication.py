from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.tokens import Token
from .models import User


class CustomJWTAuthentication(JWTAuthentication):
    """
    Custom JWT Authentication that uses our User model
    """
    def get_user(self, validated_token):
        """
        Attempts to find and return a user using the given validated token.
        """
        try:
            user_id = validated_token['user_id']
            user = User.objects.get(id=user_id, is_active=True)
        except User.DoesNotExist:
            return None
        return user


class CustomTokenObtainPairSerializer:
    """
    Custom token serializer that includes user data
    """
    @classmethod
    def get_token(cls, user):
        token = Token()
        token['user_id'] = user.id
        token['email'] = user.email or ''
        token['role'] = user.role
        return token

