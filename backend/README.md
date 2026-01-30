Backend structure (Django-style)
================================

This folder is organized to follow a typical Django REST API layout.

Structure:

- `manage.py` – Django management script (runserver, migrations, etc.)
- `core/` – Main Django project configuration
  - `__init__.py`
  - `settings.py`
  - `urls.py`
  - `wsgi.py`
- `apps/` – Your Django apps (grouped by feature)
  - `api/` – Example app to expose REST API endpoints
    - `__init__.py`
    - `admin.py`
    - `apps.py`
    - `models.py`
    - `serializers.py`
    - `views.py`
    - `urls.py`
    - `tests.py`

Note: These files are structured like a real Django project, but you must still:

1. Install Python and Django.
2. Hook this structure into a real Django project (or regenerate it with `django-admin startproject` and `startapp`).

