# ⚡ Quick Start Guide

Get the Parking Lot Management System running in 5 minutes!

## Option 1: Using Docker (Recommended) ⚡

```bash
# 1. Navigate to project directory
cd test

# 2. Start all services
docker-compose up -d

# 3. Wait for services to be ready (30 seconds)
# 4. Open browser
open http://localhost:3000

# Done! 🎉
```

**That's it!** All services are running:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Database: localhost:5432

To stop:
```bash
docker-compose down
```

---

## Option 2: Manual Setup

### Prerequisites
- Node.js 16+
- PostgreSQL 12+ installed locally
- npm

### Step 1: Setup Database

```bash
# Create database
createdb -U postgres parking_lot_db

# Initialize schema
psql -U postgres -d parking_lot_db -f backend/src/db/schema.sql

# Add a test parking lot (optional)
psql -U postgres -d parking_lot_db -c \
  "INSERT INTO parking_lots (name, capacity) VALUES ('Main Lot', 50);"
```

### Step 2: Backend Setup

```bash
cd backend
npm install
npm run build
npm run dev
```

Backend runs at: **http://localhost:5000**

### Step 3: Frontend Setup

```bash
# In a new terminal
cd frontend
npm install
npm start
```

Frontend opens at: **http://localhost:3000**

---

## Test the System

### 1. Check-In a Vehicle
- Go to http://localhost:3000
- Enter plate number (e.g., `ABC123`)
- Click "Check In"

### 2. View Status
- Go to "Active Parking Sessions" tab
- Click "Details" on any session
- See real-time fee calculation

### 3. Check-Out
- Enter same plate number
- Click "Check Out"
- Fee is calculated and displayed

---

## API Testing

### Check-In
```bash
curl -X POST http://localhost:5000/api/parking/check-in \
  -H "Content-Type: application/json" \
  -d '{"plate_number":"ABC123"}'
```

### Get Status
```bash
curl http://localhost:5000/api/parking/status/ABC123
```

### Get Availability
```bash
curl http://localhost:5000/api/parking/availability
```

### Check-Out
```bash
curl -X POST http://localhost:5000/api/parking/check-out \
  -H "Content-Type: application/json" \
  -d '{"plate_number":"ABC123"}'
```

---

## Fee Examples

| Duration | Calculation | Total |
|----------|-------------|-------|
| 1 hour | 1 × $10 | $10 |
| 2 hours | 2 × $10 | $20 |
| 3 hours | 2 × $10 + 1 × $5 | $25 |
| 5 hours | 2 × $10 + 3 × $5 | $35 |

---

## Troubleshooting

### Port Already in Use
```bash
# Change port in backend/.env
PORT=5001

# Change frontend API URL in frontend/.env
REACT_APP_API_URL=http://localhost:5001/api
```

### Database Connection Error
```bash
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Verify .env credentials match your setup
cat backend/.env
```

### Frontend Can't Connect to API
```bash
# Check backend is running
curl http://localhost:5000/health

# Check frontend .env
cat frontend/.env
```

---

## File Structure

```
test/
├── backend/           # Express API
│   ├── src/
│   │   ├── index.ts           # Main server
│   │   ├── db/
│   │   │   ├── schema.sql     # Database schema
│   │   │   └── connection.ts  # DB connection
│   │   ├── services/
│   │   │   ├── ParkingService.ts
│   │   │   ├── PaymentService.ts
│   │   │   └── AvailabilityService.ts
│   │   ├── routes/
│   │   │   └── parkingRoutes.ts
│   │   └── types/
│   │       └── index.ts
│   ├── package.json
│   └── .env
├── frontend/          # React App
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── CheckInForm.tsx
│   │   │   ├── CheckOutForm.tsx
│   │   │   ├── SessionDetail.tsx
│   │   │   ├── AvailabilityCard.tsx
│   │   │   └── SessionsList.tsx
│   │   └── api/
│   │       └── parkingAPI.ts
│   ├── package.json
│   └── .env
├── docker-compose.yml
└── README.md
```

---

## Next Steps

✅ System is running!

- 📖 Read [README.md](README.md) for detailed docs
- 🧪 See [backend/src/services/__tests__](backend/src/services/__tests__) for test examples
- 🔧 Check [backend/.env](backend/.env) to customize database settings
- 🎨 Modify [frontend styles](frontend/src/App.css) to match your branding

---

## Key Features

✨ Vehicle Check-In/Check-Out
✨ Tiered Pricing ($10/hr for 2h, then $5/hr)
✨ Real-Time Fee Calculation
✨ Payment Tracking
✨ Parking Availability Monitoring
✨ Session Management
✨ Responsive UI

---

**🅿️ Happy Parking!**
