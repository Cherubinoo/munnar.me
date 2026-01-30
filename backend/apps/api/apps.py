"""
App configuration for the API app (placeholder).
"""

from dataclasses import dataclass


@dataclass
class ApiConfig:
    """
    Lightweight stand-in for Django's AppConfig.

    In a real Django project this would inherit from `django.apps.AppConfig`.
    """

    default_auto_field: str = "django.db.models.BigAutoField"
    name: str = "apps.api"

