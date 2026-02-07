# Database Schema & Relationships

## Entity Relationship Diagram (Text)

```
┌─────────────┐
│    User     │
├─────────────┤
│ id (PK)     │
│ name        │
│ email       │◄─────┐
│ phone       │      │
│ avatar      │      │
│ provider    │      │
│ role        │      │
│ is_active   │      │
│ joined_at   │      │
└─────────────┘      │
      │              │
      │ 1            │
      │              │
      │ N            │
      │              │
┌─────▼──────────────┴─────┐
│        Journey            │
├───────────────────────────┤
│ id (PK)                   │
│ user_id (FK → User)       │
│ name                      │
│ start_date                │
│ end_date                  │
│ status                    │
│ created_at                │
│ updated_at                │
└─────┬─────────────────────┘
      │
      │ 1
      │
      │ N
      │
┌─────▼─────────────────────┐
│      JourneySpot           │
├────────────────────────────┤
│ journey_id (FK → Journey)  │
│ spot_id (FK → Spot)        │
│ order                      │
│ is_visited                 │
│ UNIQUE(journey_id, spot_id)│
└─────┬─────────────────────┘
      │
      │ N
      │
      │ 1
      │
┌─────▼─────────────┐
│      Spot         │
├───────────────────┤
│ id (PK)           │
│ name              │
│ description       │
│ image             │
│ category          │
│ ideal_time        │
│ rush_hour         │
│ latitude          │
│ longitude         │
│ entry_fee         │
└─────┬─────────────┘
      │
      │ 1
      │
      │ N
      │
┌─────▼─────────────┐
│   SpotStory       │
├───────────────────┤
│ id (PK)           │
│ spot_id (FK)      │
│ title             │
│ story_text        │
│ time_of_day       │
│ image             │
│ created_at        │
└───────────────────┘

┌─────────────┐
│    User     │
├─────────────┤
│ id (PK)     │
└─────┬───────┘
      │
      │ 1
      │
      │ N (nullable)
      │
┌─────▼─────────────┐
│     Review        │
├───────────────────┤
│ id (PK)           │
│ user_id (FK)      │
│ reviewer_name     │
│ tour_type         │
│ verdict           │
│ detail            │
│ rating            │
│ image             │
│ created_at        │
└───────────────────┘

┌─────────────┐
│ SiteContent │
├─────────────┤
│ key (PK)    │
│ content     │ (JSON)
│ updated_at  │
└─────────────┘
```

## Relationship Summary

### One-to-Many Relationships
1. **User → Journeys**: One user can have many journeys
2. **User → Reviews**: One user can have many reviews (nullable)
3. **Spot → SpotStories**: One spot can have many stories

### Many-to-Many Relationships
1. **Journey ↔ Spot**: Through `JourneySpot` junction table
   - **Additional Fields**: `order` (sequence), `is_visited` (boolean)
   - **Unique Constraint**: A spot can only appear once per journey

### Standalone Tables
1. **SiteContent**: Key-value store for CMS content (JSON field)

## Foreign Key Constraints

| Table | Foreign Key | References | On Delete |
|-------|------------|------------|-----------|
| `journeys` | `user_id` | `users.id` | CASCADE |
| `journey_spots` | `journey_id` | `journeys.id` | CASCADE |
| `journey_spots` | `spot_id` | `spots.id` | CASCADE |
| `spot_stories` | `spot_id` | `spots.id` | CASCADE |
| `reviews` | `user_id` | `users.id` | SET_NULL |

## Indexes & Constraints

### Unique Constraints
- `users.email` - Unique (nullable)
- `users.phone` - Unique (nullable)
- `journey_spots(journey_id, spot_id)` - Unique together
- `site_content.key` - Primary Key (unique)

### Default Values
- `users.is_active` = `True`
- `users.role` = `'user'`
- `users.provider` = `'email'`
- `journeys.status` = `'planned'`
- `journey_spots.is_visited` = `False`
- `journey_spots.order` = `0`
- `spots.entry_fee` = `0`
- `reviews.rating` = `5`

## Field Types & Constraints

### User Model
- **email**: EmailField (validated, unique, nullable)
- **phone**: CharField(20) (unique, nullable)
- **provider**: Choices: 'google', 'phone', 'email'
- **role**: Choices: 'user', 'admin'

### Journey Model
- **status**: Choices: 'planned', 'ongoing', 'completed'

### Spot Model
- **latitude/longitude**: FloatField (for map coordinates)
- **ideal_time/rush_hour**: CharField (free-form text)

## Query Patterns

### Common Queries

1. **Get all journeys for a user with spots**:
   ```python
   Journey.objects.filter(user_id=user_id).prefetch_related('spots')
   ```

2. **Get journey with ordered spots**:
   ```python
   journey = Journey.objects.get(id=journey_id)
   spots = journey.journeyspot_set.all().order_by('order')
   ```

3. **Mark spot as visited**:
   ```python
   JourneySpot.objects.filter(journey_id=journey_id, spot_id=spot_id).update(is_visited=True)
   ```

4. **Get spots by category**:
   ```python
   Spot.objects.filter(category='Adventure')
   ```

5. **Get reviews for a user**:
   ```python
   Review.objects.filter(user_id=user_id).order_by('-created_at')
   ```

## Database Connection Details

### Django ORM (Primary)
- **Engine**: `django.db.backends.postgresql`
- **Connection Pool**: Managed by Django
- **Migrations**: `python manage.py migrate`

### Sequelize (Legacy - Not Recommended)
- **Dialect**: `postgres`
- **Connection**: Direct Sequelize instance
- **Sync**: `sequelize.sync()` (not recommended for production)

## Notes

1. **JourneySpot Order**: The `order` field determines the sequence of spots in a journey
2. **Visit Tracking**: `is_visited` tracks which spots have been visited in a journey
3. **Soft Deletes**: No soft delete implementation - records are hard deleted
4. **Timestamps**: `created_at` and `updated_at` are auto-managed by Django
5. **JSON Content**: `SiteContent.content` stores flexible JSON data for CMS

