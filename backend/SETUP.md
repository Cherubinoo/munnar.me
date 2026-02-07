# Backend Setup Guide

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Set Up PostgreSQL Database**
   - Create a new PostgreSQL database:
     ```sql
     CREATE DATABASE munnar_db;
     ```
   - Or use your preferred database name

3. **Configure Environment Variables**
   - Create a `.env` file in the `backend` directory:
     ```env
     PORT=5000
     NODE_ENV=development
     
     DB_HOST=localhost
     DB_PORT=5432
     DB_NAME=munnar_db
     DB_USER=postgres
     DB_PASS=your_password_here
     ```
   - Replace `your_password_here` with your PostgreSQL password

4. **Run Database Migrations**
   - The server will automatically sync models on startup
   - Models are defined in `src/models/`

5. **Seed Database (Optional)**
   ```bash
   node src/seed.js
   ```
   ⚠️ **Warning**: This will drop all existing tables and recreate them with seed data

## Running the Server

```bash
npm start
# or
node server.js
```

The server will start on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Spots
- `GET /api/spots` - Get all spots
- `GET /api/spots/:id` - Get single spot
- `POST /api/spots` - Create new spot
- `PUT /api/spots/:id` - Update spot
- `DELETE /api/spots/:id` - Delete spot

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user
- `POST /api/users/auth/google` - Google authentication
- `POST /api/users/auth/phone` - Phone authentication check
- `POST /api/users/auth/phone/complete` - Complete phone signup

### Journeys
- `GET /api/journeys` - Get all journeys (optional: `?userId=1`)
- `GET /api/journeys/:id` - Get single journey
- `POST /api/journeys` - Create new journey
- `PUT /api/journeys/:id` - Update journey
- `DELETE /api/journeys/:id` - Delete journey
- `PATCH /api/journeys/:id/spots/:spotId/visit` - Mark spot as visited

## Database Models

### User
- id, name, email, phone, avatar, provider, joinedAt

### Spot
- id, name, description, image, category, idealTime, rushHour, latitude, longitude, entryFee

### Journey
- id, name, startDate, endDate, status, userId
- Many-to-many relationship with Spots (with order and isVisited)

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check `.env` file has correct credentials
- Verify database exists: `psql -U postgres -l`

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill the process using port 5000

### Models Not Syncing
- Check database connection
- Ensure all model files are properly exported
- Check console for error messages

## Development Notes

- Models are automatically synced on server start (no migrations needed for development)
- Use `force: true` in `sequelize.sync()` only for development resets
- All routes are mounted under `/api` prefix
- CORS is enabled for all origins (configure in production)

