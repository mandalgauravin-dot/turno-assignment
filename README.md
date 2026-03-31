# Turno Motors — Multi-Brand Vehicle Store

A full-stack vehicle store application where customers can explore, filter, bookmark, and book vehicles across multiple automobile brands. Includes an admin panel for adding new vehicles and a dashboard for inventory analytics.

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Vite, TailwindCSS, React Router |
| Backend   | Node.js, Express.js                 |
| Database  | PostgreSQL 14+                      |
| Icons     | Lucide React                        |

## Features

- **Vehicle Catalog** — Grid view with search, brand/fuel/price filters, pagination
- **Vehicle Details** — Full specs, images, bookmark & book actions
- **Wishlist** — Save/remove vehicles from bookmarks
- **Book a Vehicle** — Form with validation, confirmation, and redirect to bookings
- **My Bookings** — View all booking history with vehicle details
- **Dashboard** — Inventory analytics: vehicles by brand, fuel type, price ranges, matrix view
- **Admin Panel** — Token-protected form to add new vehicles to the catalog

## Prerequisites

- **Node.js** v18+ (use `nvm use 18` if using nvm)
- **npm** v8+
- **PostgreSQL** 14+ (running locally)

## Setup & Run

### 1. Clone the repository

```bash
git clone <repo-url>
cd turno-assignment
```

### 2. Create the PostgreSQL database

```bash
psql postgres -c "CREATE DATABASE turno_vehicles;"
```

### 3. Backend

```bash
cd backend
nvm use 18        # or ensure Node.js v18+ is active
npm install
npm run dev
```

The backend server starts at **http://localhost:5000**. Tables are automatically created and seeded with 19 sample vehicles on first run.

The default connection string is `postgresql://localhost:5432/turno_vehicles`. To customize, edit `backend/.env`:

```
DATABASE_URL=postgresql://user:password@localhost:5432/turno_vehicles
```

### 4. Frontend

```bash
cd frontend
nvm use 18        # or ensure Node.js v18+ is active
npm install
npm run dev
```

The frontend dev server starts at **http://localhost:3000** with API proxy to the backend.

### 5. Open in browser

Navigate to **http://localhost:3000**

## API Endpoints

### Vehicles
| Method | Endpoint               | Description                    |
|--------|------------------------|--------------------------------|
| GET    | `/api/vehicles`        | List vehicles (supports filters) |
| GET    | `/api/vehicles/:id`    | Get vehicle by ID              |
| GET    | `/api/vehicles/summary`| Inventory analytics summary    |
| POST   | `/api/vehicles`        | Add new vehicle (admin)        |

**Query Parameters for GET /api/vehicles:**
- `brand` — Filter by brand name
- `fuel_type` — `Petrol`, `Diesel`, `Electric`, `Hybrid`
- `min_price` / `max_price` — Price range filter
- `search` — Text search across name, brand, description
- `sort_by` — `price`, `name`, `brand`, `year`
- `sort_order` — `asc`, `desc`
- `page` / `limit` — Pagination

### Bookmarks
| Method | Endpoint              | Description            |
|--------|-----------------------|------------------------|
| GET    | `/api/bookmarks`      | List all bookmarks     |
| POST   | `/api/bookmarks`      | Add bookmark           |
| DELETE | `/api/bookmarks/:id`  | Remove bookmark        |

### Bookings
| Method | Endpoint           | Description         |
|--------|--------------------|---------------------|
| GET    | `/api/bookings`    | List all bookings   |
| POST   | `/api/bookings`    | Create a booking    |

### Health
| Method | Endpoint       | Description     |
|--------|----------------|-----------------|
| GET    | `/api/health`  | Server health   |

## Admin Access

The "Add Vehicle" page is protected with a simple token.

**Admin Token:** `turno-admin-secret-2024`

Pass the token as `x-admin-token` header for API calls, or enter it in the admin page UI.

## Database Schema

```sql
-- vehicles: id, brand, name, price, fuel_type, image_url, thumbnail_url,
--           description, horsepower, mileage, transmission, seating_capacity,
--           year, color, created_at, updated_at

-- bookmarks: id, vehicle_id (FK), created_at

-- bookings: id, vehicle_id (FK), customer_name, customer_email,
--           customer_phone, booking_date, status
```

Tables are normalized with foreign keys, UUID primary keys, and indexed on frequently queried columns (brand, fuel_type, price).

## Sample cURL Commands

```bash
# Get all vehicles
curl http://localhost:5000/api/vehicles

# Filter by brand
curl "http://localhost:5000/api/vehicles?brand=Toyota"

# Filter by fuel type and price range
curl "http://localhost:5000/api/vehicles?fuel_type=Electric&min_price=1000000"

# Get vehicle details
curl http://localhost:5000/api/vehicles/<vehicle-id>

# Get summary/analytics
curl http://localhost:5000/api/vehicles/summary

# Add bookmark
curl -X POST http://localhost:5000/api/bookmarks \
  -H "Content-Type: application/json" \
  -d '{"vehicle_id": "<vehicle-id>"}'

# Get bookmarks
curl http://localhost:5000/api/bookmarks

# Delete bookmark
curl -X DELETE http://localhost:5000/api/bookmarks/<bookmark-id>

# Create booking
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"vehicle_id":"<vehicle-id>","customer_name":"John Doe","customer_email":"john@example.com","customer_phone":"9876543210"}'

# Get bookings
curl http://localhost:5000/api/bookings

# Add vehicle (admin)
curl -X POST http://localhost:5000/api/vehicles \
  -H "Content-Type: application/json" \
  -H "x-admin-token: turno-admin-secret-2024" \
  -d '{"brand":"Kia","name":"Seltos","price":1500000,"fuel_type":"Petrol","description":"A popular compact SUV","image_url":"https://example.com/seltos.jpg"}'
```

## Project Structure

```
turno-assignment/
├── backend/
│   ├── src/
│   │   ├── database.js       # PostgreSQL connection & schema
│   │   ├── seed.js           # Sample data seeding
│   │   ├── index.js          # Express server
│   │   └── routes/
│   │       ├── vehicles.js   # Vehicle CRUD + filters + summary
│   │       ├── bookmarks.js  # Bookmark CRUD
│   │       └── bookings.js   # Booking CRUD
│   ├── package.json
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── VehicleCard.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   └── BookingModal.jsx
│   │   ├── pages/            # Route pages
│   │   │   ├── CatalogPage.jsx
│   │   │   ├── VehicleDetailPage.jsx
│   │   │   ├── BookmarksPage.jsx
│   │   │   ├── BookingsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   └── AdminPage.jsx
│   │   ├── context/
│   │   │   └── AppContext.jsx # Global state for bookmarks
│   │   ├── services/
│   │   │   └── api.js        # API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── .gitignore
├── postman_collection.json
└── README.md
```
