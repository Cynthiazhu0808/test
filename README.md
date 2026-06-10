# 🅿️ Parking Lot Management System

A full-stack web application for managing parking lot operations, including vehicle check-in/check-out, tiered fee calculation, payment tracking, and real-time availability monitoring.

## Features

✅ **Vehicle Check-In/Check-Out**: Seamless vehicle entry and exit management
✅ **Tiered Pricing**: 
   - First 2 hours: $10/hour
   - After 2 hours: $5/hour
✅ **Real-Time Fee Calculation**: Automatic fee calculation with remaining balance tracking
✅ **Payment Tracking**: Record and manage payments per parking session
✅ **Availability Monitoring**: Real-time parking space availability and occupancy rate
✅ **Session Management**: View all active parking sessions with search/filter
✅ **Responsive UI**: Beautiful, mobile-friendly dashboard

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Port**: 5000

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **HTTP Client**: Axios
- **Styling**: CSS3
- **Port**: 3000

## Project Structure

```
parking-lot-system/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── connection.ts      # Database connection
│   │   │   └── schema.sql         # Database schema
│   │   ├── services/
│   │   │   ├── ParkingService.ts  # Core parking logic
│   │   │   ├── PaymentService.ts  # Fee calculation
│   │   │   └── AvailabilityService.ts # Availability tracking
│   │   ├── routes/
│   │   │   └── parkingRoutes.ts   # REST API routes
│   │   ├── types/
│   │   │   └── index.ts           # TypeScript types
│   │   └── index.ts               # Express app setup
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── parkingAPI.ts      # API client
│   │   ├── components/
│   │   │   ├── CheckInForm.tsx
│   │   │   ├── CheckOutForm.tsx
│   │   │   ├── SessionDetail.tsx
│   │   │   ├── AvailabilityCard.tsx
│   │   │   └── SessionsList.tsx
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.tsx
│   │   └── index.css
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
└── docker-compose.yml
```

## Setup & Installation

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL 12+ (or Docker)
- Git

### Option 1: Manual Setup

#### 1. Backend Setup

```bash
cd backend
npm install

# Set up PostgreSQL database
# Update .env with your database credentials
# DB_USER=postgres
# DB_PASSWORD=postgres
# DB_HOST=localhost
# DB_NAME=parking_lot_db

# Build and run
npm run build
npm run dev
```

#### 2. Initialize Database

```bash
# Connect to PostgreSQL and run schema
psql -U postgres -d parking_lot_db -f src/db/schema.sql

# Or insert test parking lot
psql -U postgres -d parking_lot_db -c "INSERT INTO parking_lots (name, capacity) VALUES ('Main Lot', 50);"
```

#### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend will open at `http://localhost:3000`

### Option 2: Docker Setup (Recommended)

```bash
# From project root
docker-compose up -d

# Backend will be at http://localhost:5000
# Frontend will be at http://localhost:3000
# PostgreSQL will be at localhost:5432

# Initialize database
docker exec parking-lot-db psql -U postgres -d parking_lot_db -f /docker-entrypoint-initdb.d/schema.sql
```

## API Endpoints

### Check-In
```bash
POST /api/parking/check-in
Content-Type: application/json

{
  "plate_number": "ABC123"
}
```

**Response:**
```json
{
  "message": "Vehicle checked in successfully",
  "session": {
    "id": 1,
    "vehicle_id": 1,
    "parking_lot_id": 1,
    "entry_time": "2026-06-10T10:00:00Z",
    "status": "active"
  }
}
```

### Check-Out
```bash
POST /api/parking/check-out
Content-Type: application/json

{
  "plate_number": "ABC123"
}
```

### Get Status
```bash
GET /api/parking/status/:plate

# Example: GET /api/parking/status/ABC123
```

**Response:**
```json
{
  "plate_number": "ABC123",
  "session_id": 1,
  "entry_time": "2026-06-10T10:00:00Z",
  "elapsed_minutes": 120,
  "elapsed_hours": "2.00",
  "total_fee": 20,
  "amount_paid": 0,
  "remaining_fee": 20,
  "rate_breakdown": {
    "tier1Hours": 2,
    "tier1Rate": 10,
    "tier1Total": 20,
    "tier2Hours": 0,
    "tier2Rate": 5,
    "tier2Total": 0,
    "total": 20
  }
}
```

### Get Availability
```bash
GET /api/parking/availability
```

**Response:**
```json
{
  "capacity": 50,
  "occupied": 12,
  "available": 38,
  "occupancyRate": 24
}
```

### Get All Sessions
```bash
GET /api/parking/sessions
```

### Record Payment
```bash
POST /api/parking/payment
Content-Type: application/json

{
  "session_id": 1,
  "amount": 10,
  "payment_method": "cash"
}
```

## Usage Guide

### Check-In a Vehicle
1. Enter the plate number in the "Check In" form
2. Click "Check In"
3. Vehicle is now parked and timer starts

### Monitor Parking
- View all active vehicles in the "Active Parking Sessions" table
- Click "Details" on any session to see full breakdown
- Check real-time availability in the "Parking Availability" card

### Check-Out a Vehicle
1. Enter the plate number in the "Check Out" form
2. Click "Check Out"
3. Fee is calculated and vehicle is removed from active sessions

### Make Payment
1. Get session ID from the API or details view
2. Call payment endpoint or use frontend (if integrated)
3. Fee balance is updated

## Pricing Model

| Duration | Rate | Example |
|----------|------|---------|
| 0-2 hours | $10/hour | 1 hour = $10, 2 hours = $20 |
| 2+ hours | $5/hour | 3 hours = $25 ($20 + $5), 5 hours = $35 ($20 + $15) |

**Note**: Partial hours are rounded up to the nearest full hour.

## Testing

### Test Scenarios

**Scenario 1: 1-hour parking**
```
1. Check-in: ABC123
2. Wait 1 hour or simulate
3. Status: Total fee = $10
4. Check-out: ABC123
```

**Scenario 2: 3-hour parking**
```
1. Check-in: XYZ789
2. Wait/simulate 3 hours
3. Status: Total fee = $25 ($20 + $5)
4. Record payment: $15
5. Remaining fee = $10
```

## Environment Variables

### Backend (.env)
```
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=parking_lot_db
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Future Enhancements

- [ ] Multi-zone parking lots
- [ ] Dynamic pricing based on demand
- [ ] Vehicle type-based pricing (car, motorcycle, truck)
- [ ] Monthly/yearly passes
- [ ] Admin dashboard with analytics
- [ ] Email/SMS notifications
- [ ] License plate recognition (OCR)
- [ ] Mobile app (React Native)
- [ ] Payment gateway integration
- [ ] Revenue reporting

## Error Handling

The system handles common errors:
- Duplicate check-in prevention
- Duplicate check-out prevention
- No available spaces
- Invalid plate format
- Session not found
- Database connection errors

All errors are logged and returned with appropriate HTTP status codes.

## Performance Considerations

- Database queries are indexed for fast lookups
- Real-time data updates every 30 seconds
- Efficient fee calculation (no database loops)
- Responsive UI with optimistic updates

## Database Schema

### Tables
- `parking_lots`: Parking lot configuration
- `vehicles`: Vehicle records
- `parking_sessions`: Active/completed parking sessions
- `payment_records`: Payment history

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

MIT License - feel free to use this project!

## Support

For issues, questions, or suggestions:
- Create an issue on GitHub
- Contact: [your-email@example.com]

---

**Happy Parking! 🚗**
