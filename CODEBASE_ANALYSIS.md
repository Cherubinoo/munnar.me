# Munnar.me Codebase Analysis

## Executive Summary

This is a **tourism platform** for Munnar, Kerala, featuring a dual-backend architecture (Django + Express.js) with a React frontend. The project is in a **transition state** - migrating from Express.js/Sequelize to Django REST Framework, but both backends currently exist.

---

## 🏗️ Project Architecture

### **Frontend** (`frontend/`)
- **Framework**: React 18 with Vite
- **Routing**: React Router DOM v7
- **UI Libraries**: Framer Motion, Leaflet (maps), Google Maps API
- **Port**: 3000 (default Vite dev server)
- **Build Output**: `frontend/dist/`

### **Backend - Django** (`backend/`) ⭐ **PRIMARY BACKEND**
- **Framework**: Django 4.2.7 + Django REST Framework 3.14.0
- **Database**: PostgreSQL (configured via `.env`)
- **Port**: 8000
- **Status**: **Active** - This is the main backend according to `DJANGO_SETUP.md`

### **Backend - Express.js** (`backend/`) ⚠️ **LEGACY**
- **Framework**: Express.js 5.2.1 + Sequelize ORM
- **Database**: PostgreSQL (same database, different ORM)
- **Port**: 5000
- **Status**: **Deprecated** - According to `DJANGO_SETUP.md`, "The Express.js backend is no longer needed"

---

## 📊 Database Architecture

### **Database Type**: PostgreSQL
- **Database Name**: `munnar_db` (configurable via `.env`)
- **Connection**: Both backends connect to the same PostgreSQL database

### **Django Models** (Primary - in `backend/apps/api/models.py`)

#### 1. **User Model**
```python
- id (BigAutoField, Primary Key)
- name (CharField, max 255)
- email (EmailField, unique, nullable)
- phone (CharField, max 20, unique, nullable)
- avatar (URLField, nullable)
- provider (CharField): 'google', 'phone', 'email'
- role (CharField): 'user', 'admin'
- is_active (BooleanField, default=True)
- joined_at (DateTimeField, auto_now_add)
```
**Table**: `users`

#### 2. **Spot Model**
```python
- id (BigAutoField, Primary Key)
- name (CharField, max 255)
- description (TextField, nullable)
- image (URLField, nullable)
- category (CharField, max 100, nullable)
- ideal_time (CharField, nullable)  # e.g., 'Early Morning'
- rush_hour (CharField, nullable)    # e.g., '10 AM - 2 PM'
- latitude (FloatField, nullable)
- longitude (FloatField, nullable)
- entry_fee (IntegerField, default=0)
```
**Table**: `spots`

#### 3. **Journey Model**
```python
- id (BigAutoField, Primary Key)
- user (ForeignKey → User, CASCADE delete)
- name (CharField, max 255)
- start_date (DateField, nullable)
- end_date (DateField, nullable)
- status (CharField): 'planned', 'ongoing', 'completed'
- created_at (DateTimeField, auto_now_add)
- updated_at (DateTimeField, auto_now)
- spots (ManyToMany → Spot, through JourneySpot)
```
**Table**: `journeys`

#### 4. **JourneySpot Model** (Junction Table)
```python
- journey (ForeignKey → Journey, CASCADE)
- spot (ForeignKey → Spot, CASCADE)
- order (IntegerField, default=0)  # Order of spots in journey
- is_visited (BooleanField, default=False)
```
**Table**: `journey_spots`
**Unique Constraint**: `(journey, spot)`

#### 5. **Review Model**
```python
- id (BigAutoField, Primary Key)
- user (ForeignKey → User, SET_NULL, nullable)
- reviewer_name (CharField, max 255)
- tour_type (CharField, nullable)
- verdict (CharField, nullable)  # e.g., "Must Do"
- detail (TextField)
- rating (IntegerField, default=5)
- image (URLField, nullable)
- created_at (DateTimeField, auto_now_add)
```
**Table**: `reviews`

#### 6. **SpotStory Model**
```python
- id (BigAutoField, Primary Key)
- spot (ForeignKey → Spot, CASCADE)
- title (CharField, max 255)
- story_text (TextField)
- time_of_day (CharField, max 100, nullable)
- image (URLField, nullable)
- created_at (DateTimeField, auto_now_add)
```
**Table**: `spot_stories`

#### 7. **SiteContent Model**
```python
- key (CharField, max 50, Primary Key, unique)
- content (JSONField, default=dict)
- updated_at (DateTimeField, auto_now)
```
**Table**: `site_content`
**Purpose**: Stores CMS content (pages, services, etc.)

---

## 🔌 Database Connections

### **Django Connection** (`backend/core/settings.py`)
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('DB_NAME', 'munnar_db'),
        'USER': os.environ.get('DB_USER', 'postgres'),
        'PASSWORD': os.environ.get('DB_PASS', ''),
        'HOST': os.environ.get('DB_HOST', 'localhost'),
        'PORT': os.environ.get('DB_PORT', '5432'),
    }
}
```
**Environment Variables Required**:
- `DB_NAME` (default: `munnar_db`)
- `DB_USER` (default: `postgres`)
- `DB_PASS` (required)
- `DB_HOST` (default: `localhost`)
- `DB_PORT` (default: `5432`)

### **Express.js Connection** (`backend/src/config/database.js`)
```javascript
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false
    }
);
```
**Note**: Uses same environment variables as Django

---

## 🌐 API Endpoints

### **Django REST Framework** (Port 8000) ⭐ **ACTIVE**

#### Base URL: `http://localhost:8000/api/`

#### **Users** (`/api/users/`)
- `GET /api/users/` - List all users
- `GET /api/users/{id}/` - Get single user
- `PUT /api/users/{id}/` - Update user
- `POST /api/users/auth/google/` - Google authentication
- `POST /api/users/auth/phone/` - Phone authentication check
- `POST /api/users/auth/phone/complete/` - Complete phone signup
- `POST /api/users/auth/email/` - Email authentication

#### **Spots** (`/api/spots/`)
- `GET /api/spots/` - List all spots
- `GET /api/spots/{id}/` - Get single spot
- `POST /api/spots/` - Create spot
- `PUT /api/spots/{id}/` - Update spot
- `DELETE /api/spots/{id}/` - Delete spot
- `GET /api/spots/stats/` - Dashboard statistics

#### **Journeys** (`/api/journeys/`)
- `GET /api/journeys/` - List journeys (optional: `?userId=1`)
- `GET /api/journeys/{id}/` - Get single journey
- `POST /api/journeys/` - Create journey
- `PUT /api/journeys/{id}/` - Update journey
- `DELETE /api/journeys/{id}/` - Delete journey
- `PATCH /api/journeys/{id}/spots/{spot_id}/visit/` - Mark spot as visited

#### **Reviews** (`/api/reviews/`)
- Full CRUD operations (ViewSet)

#### **Stories** (`/api/stories/`)
- Full CRUD operations (ViewSet)

#### **Content Management** (`/api/content/`)
- `GET /api/content/` - Get all site content
- `PUT /api/content/` - Update all site content
- `GET /api/content/{section}/` - Get specific section
- `PUT /api/content/{section}/` - Update specific section

#### **Admin Panel**
- `http://localhost:8000/admin/` - Django admin interface

### **Express.js** (Port 5000) ⚠️ **LEGACY**

#### Base URL: `http://localhost:5000/api/`

**Note**: These endpoints exist but are deprecated. Frontend should use Django endpoints.

---

## 📁 Folder Structure

```
munnar.me/
├── backend/
│   ├── apps/
│   │   └── api/                    # Django app
│   │       ├── models.py           # Database models
│   │       ├── views.py            # API views/ViewSets
│   │       ├── serializers.py     # DRF serializers
│   │       ├── urls.py             # API routes
│   │       └── migrations/         # Django migrations
│   ├── core/                       # Django project settings
│   │   ├── settings.py            # Main config (DB, CORS, etc.)
│   │   └── urls.py                # Root URL config
│   ├── src/                        # Express.js backend (LEGACY)
│   │   ├── config/
│   │   │   └── database.js        # Sequelize connection
│   │   ├── models/                # Sequelize models
│   │   │   ├── User.js
│   │   │   ├── Spot.js
│   │   │   └── Journey.js
│   │   ├── routes/                # Express routes
│   │   │   ├── index.js
│   │   │   ├── users.js
│   │   │   ├── spots.js
│   │   │   └── journeys.js
│   │   └── services/
│   │       └── emailService.js    # Email templates (not implemented)
│   ├── server.js                   # Express.js entry point
│   ├── manage.py                   # Django management script
│   ├── requirements.txt            # Python dependencies
│   ├── package.json                # Node.js dependencies
│   ├── ENV_TEMPLATE.txt           # Environment variables template
│   └── db.sqlite3                  # SQLite (if used, should be PostgreSQL)
│
├── frontend/
│   ├── src/
│   │   ├── admin/                 # Admin dashboard pages
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── ContentManagement.jsx
│   │   │   └── ManageSpots.jsx
│   │   ├── components/            # Reusable React components
│   │   ├── config/
│   │   │   └── api.js             # API endpoint configuration
│   │   ├── context/               # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/                 # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── ServicesPage.jsx
│   │   │   ├── GalleryPage.jsx
│   │   │   ├── CustomizePathPage.jsx
│   │   │   ├── SpotStoriesPage.jsx
│   │   │   ├── ReviewsPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── ...
│   │   ├── App.jsx                # Main app component
│   │   └── main.jsx               # Entry point
│   ├── public/                    # Static assets
│   │   ├── assets/
│   │   ├── frames/                # 192 PNG frames (for animation)
│   │   └── images/
│   └── dist/                      # Build output
│
└── raw images/                    # Source images/videos
    └── output_frames/             # 192 PNG frames for landing page
```

---

## 🔧 Configuration Files

### **Environment Variables** (`.env` - create from `ENV_TEMPLATE.txt`)

```env
# Django Configuration
SECRET_KEY=your-secret-key-change-in-production
DEBUG=True

# PostgreSQL Database Configuration (Required)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=munnar_db
DB_USER=postgres
DB_PASS=your_password_here
```

### **Frontend API Config** (`frontend/src/config/api.js`)
- **Base URL**: `http://localhost:8000` (Django backend)
- **Configurable**: Via `VITE_API_URL` environment variable

### **CORS Configuration** (`backend/core/settings.py`)
- **Allowed Origins**: `http://localhost:3000`, `http://127.0.0.1:3000`
- **Development**: `CORS_ALLOW_ALL_ORIGINS = True` when `DEBUG = True`

---

## 🔄 Data Flow

### **Authentication Flow**
1. **Google Auth**: Frontend → `POST /api/users/auth/google/` → Django creates/retrieves user
2. **Phone Auth**: 
   - Step 1: `POST /api/users/auth/phone/` → Check if user exists
   - Step 2: `POST /api/users/auth/phone/complete/` → Create new user
3. **Email Auth**: `POST /api/users/auth/email/` → Create/retrieve user

### **Journey Creation Flow**
1. Frontend → `POST /api/journeys/` with `spot_ids` array
2. Django creates Journey and JourneySpot records with order
3. Response includes full journey with spots

### **Spot Visit Tracking**
1. Frontend → `PATCH /api/journeys/{id}/spots/{spot_id}/visit/`
2. Django updates `JourneySpot.is_visited` field

---

## ⚠️ Issues & Observations

### **1. Dual Backend Architecture**
- **Problem**: Both Django and Express.js backends exist, causing confusion
- **Status**: Express.js is marked as deprecated but still present
- **Recommendation**: Remove Express.js backend or clearly document which to use

### **2. Missing Import in Django Views**
- **File**: `backend/apps/api/views.py`
- **Issue**: `JourneySpotSerializer` is used on line 151 but not imported
- **Fix Required**: Add to imports: `from .serializers import ..., JourneySpotSerializer`

### **3. Database Migration State**
- **SQLite File Present**: `db.sqlite3` exists but should use PostgreSQL
- **Recommendation**: Ensure migrations are run against PostgreSQL, not SQLite

### **4. Email Service Not Implemented**
- **File**: `backend/src/services/emailService.js`
- **Status**: Only generates templates, doesn't send emails
- **TODO**: Implement Gmail integration (commented in code)

### **5. Frontend API Configuration**
- **Current**: Points to Django (`localhost:8000`)
- **Status**: ✅ Correctly configured

### **6. Environment Variables**
- **Template**: `ENV_TEMPLATE.txt` exists
- **Required**: Create `.env` file from template before running

---

## 🚀 Setup Requirements

### **Prerequisites**
1. **Python 3.8+** (for Django)
2. **Node.js** (for frontend, optional for Express.js)
3. **PostgreSQL 12+** (database)
4. **pip** (Python package manager)

### **Backend Setup (Django)**
```bash
cd backend
venv\Scripts\activate  # Windows
pip install -r requirements.txt
# Create .env from ENV_TEMPLATE.txt
python manage.py migrate
python manage.py runserver  # Runs on port 8000
```

### **Frontend Setup**
```bash
cd frontend
npm install
npm run dev  # Runs on port 3000
```

---

## 📝 Key Features

1. **User Management**: Google/Phone/Email authentication
2. **Spot Management**: Tourist spots with location, timing, fees
3. **Journey Planning**: Users can create journeys with multiple spots
4. **Visit Tracking**: Mark spots as visited in journeys
5. **Reviews & Stories**: User reviews and spot stories
6. **Content Management**: Admin panel for site content
7. **Admin Dashboard**: Analytics, spot management, content editing

---

## 🔐 Security Considerations

1. **CORS**: Configured for development (allows all in DEBUG mode)
2. **Secret Key**: Should be changed in production
3. **Database Password**: Stored in `.env` (not committed)
4. **Permissions**: Currently `AllowAny` - should implement proper auth
5. **Admin Access**: Protected routes in frontend, but backend needs auth

---

## 📊 Database Schema Summary

```
users (id, name, email, phone, avatar, provider, role, is_active, joined_at)
spots (id, name, description, image, category, ideal_time, rush_hour, latitude, longitude, entry_fee)
journeys (id, user_id, name, start_date, end_date, status, created_at, updated_at)
journey_spots (journey_id, spot_id, order, is_visited)  [Junction Table]
reviews (id, user_id, reviewer_name, tour_type, verdict, detail, rating, image, created_at)
spot_stories (id, spot_id, title, story_text, time_of_day, image, created_at)
site_content (key, content, updated_at)
```

---

## 🎯 Recommendations

1. **Remove Express.js Backend**: Clean up legacy code
2. **Fix Missing Import**: Add `JourneySpotSerializer` to views.py imports
3. **Implement Authentication**: Add JWT or session-based auth
4. **Complete Email Service**: Implement Gmail integration
5. **Database Verification**: Ensure PostgreSQL is used, not SQLite
6. **API Documentation**: Consider adding Swagger/OpenAPI docs
7. **Testing**: Add unit tests for models and views
8. **Error Handling**: Standardize error responses across API

---

## 📚 Technology Stack Summary

| Component | Technology | Version |
|-----------|-----------|---------|
| Frontend | React | 18.2.0 |
| Frontend Build | Vite | 4.3.9 |
| Backend (Primary) | Django | 4.2.7 |
| API Framework | Django REST Framework | 3.14.0 |
| Database | PostgreSQL | 12+ |
| Database ORM (Django) | Django ORM | Built-in |
| Database ORM (Legacy) | Sequelize | 6.37.7 |
| Backend (Legacy) | Express.js | 5.2.1 |
| Maps | Leaflet, Google Maps | - |
| Animations | Framer Motion | 12.29.0 |

---

**Last Updated**: Based on current codebase analysis
**Status**: Project in active development with migration from Express.js to Django

