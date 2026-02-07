# Django Backend Setup Guide

## Prerequisites

- Python 3.8 or higher
- PostgreSQL (v12 or higher)
- pip

## Installation

1. **Activate Virtual Environment**
   ```bash
   cd backend
   # On Windows
   venv\Scripts\activate
   # On Mac/Linux
   source venv/bin/activate
   ```

2. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set Up Environment Variables**
   - Copy `ENV_TEMPLATE.txt` to `.env`
   - Fill in your PostgreSQL credentials:
     ```env
     SECRET_KEY=your-secret-key-here
     DEBUG=True
     DB_HOST=localhost
     DB_PORT=5432
     DB_NAME=munnar_db
     DB_USER=postgres
     DB_PASS=your_password_here
     ```

4. **Create PostgreSQL Database**
   ```sql
   CREATE DATABASE munnar_db;
   ```

5. **Run Migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

6. **Create Superuser (Optional - for admin panel)**
   ```bash
   python manage.py createsuperuser
   ```

7. **Run Server**
   ```bash
   python manage.py runserver
   ```

The server will start on `http://localhost:8000`

## API Endpoints

### Base URL: `http://localhost:8000/api/`

### Users
- `GET /api/users/` - List all users
- `GET /api/users/{id}/` - Get single user
- `PUT /api/users/{id}/` - Update user
- `POST /api/users/auth/google/` - Google authentication
- `POST /api/users/auth/phone/` - Phone authentication check
- `POST /api/users/auth/phone/complete/` - Complete phone signup

### Spots
- `GET /api/spots/` - List all spots
- `GET /api/spots/{id}/` - Get single spot
- `POST /api/spots/` - Create spot
- `PUT /api/spots/{id}/` - Update spot
- `DELETE /api/spots/{id}/` - Delete spot

### Journeys
- `GET /api/journeys/` - List journeys (optional: `?userId=1`)
- `GET /api/journeys/{id}/` - Get single journey
- `POST /api/journeys/` - Create journey
- `PUT /api/journeys/{id}/` - Update journey
- `DELETE /api/journeys/{id}/` - Delete journey
- `PATCH /api/journeys/{id}/spots/{spot_id}/visit/` - Mark spot as visited

### Admin Panel
- `http://localhost:8000/admin/` - Django admin interface

## Database Models

### User
- id, name, email, phone, avatar, provider, joined_at

### Spot
- id, name, description, image, category, ideal_time, rush_hour, latitude, longitude, entry_fee

### Journey
- id, name, start_date, end_date, status, user, created_at, updated_at
- Many-to-many relationship with Spots (through JourneySpot with order and is_visited)

## Frontend Integration

Update your frontend API calls from:
- `http://localhost:5000/api/*` (Express.js)

To:
- `http://localhost:8000/api/*` (Django)

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check `.env` file has correct credentials
- Verify database exists: `psql -U postgres -l`

### Migration Errors
- Make sure all dependencies are installed: `pip install -r requirements.txt`
- Try: `python manage.py makemigrations apps`
- Then: `python manage.py migrate`

### CORS Issues
- Check `CORS_ALLOWED_ORIGINS` in `settings.py`
- In development, `CORS_ALLOW_ALL_ORIGINS = True` when `DEBUG = True`

## Notes

- The Express.js backend (`server.js`) is no longer needed
- All database operations now go through Django ORM
- Django admin panel available at `/admin/` for managing data

