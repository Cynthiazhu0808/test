# 📖 Getting Started - Read This First!

## Welcome to the Parking Lot Management System! 🅿️

This is your complete guide to understanding and running the system.

---

## 📚 Documentation Guide

### 🔴 Start Here (5 minutes)
**[QUICK_START.md](QUICK_START.md)** - Get the system running in 5 minutes
- Docker option (recommended)
- Manual setup option
- Quick testing guide

### 🟠 Detailed Documentation (20 minutes)
**[README.md](README.md)** - Complete project documentation
- Features overview
- Tech stack explanation
- Full setup instructions
- API endpoint documentation
- Environment variables
- Error handling info
- Future enhancements

### 🟡 Architecture & Design (15 minutes)
**[ARCHITECTURE.md](ARCHITECTURE.md)** - System design details
- Component architecture
- Data flow diagrams
- Pricing engine algorithm
- Database schema
- REST API design
- Security considerations
- Performance optimizations

### 🟢 Project Structure (5 minutes)
**[PROJECT_FILES.md](PROJECT_FILES.md)** - Complete file listing
- All 43 files created
- File organization by category
- Database schema overview
- API endpoints list
- React components list
- Statistics and counts

### 🔵 Implementation Summary (2 minutes)
**[IMPLEMENTATION_COMPLETE.md](IMPLEMENTATION_COMPLETE.md)** - What was delivered
- Quick feature list
- Tech stack summary
- Next steps
- Customization guide
- Verification checklist

---

## ⚡ Quick Start Commands

### Option 1: Docker (Recommended)
```bash
cd /Users/cynthiazhu/test
docker-compose up -d
open http://localhost:3000
```

### Option 2: Manual Setup
```bash
# Terminal 1: Database (if not using Docker)
createdb -U postgres parking_lot_db
psql -U postgres -d parking_lot_db -f backend/src/db/schema.sql

# Terminal 2: Backend
cd backend && npm install && npm run dev

# Terminal 3: Frontend
cd frontend && npm install && npm start
```

---

## 🎯 What You Get

### Frontend (React)
- 🖥️ **Dashboard** - Main interface at `http://localhost:3000`
- 📝 **Check-In Form** - Enter plate number and check in
- 🚪 **Check-Out Form** - Exit vehicle and see final fees
- 📊 **Availability Card** - Real-time parking space display
- 📋 **Sessions List** - All active parking with details
- 🔍 **Search** - Filter by plate number

### Backend (REST API)
- 🔌 **6 API Endpoints** at `http://localhost:5000/api/parking`
- ✅ Check-in/Check-out
- 💰 Fee calculation
- 📈 Availability tracking
- 💳 Payment recording

### Database (PostgreSQL)
- 🗄️ **4 Tables** optimized for parking operations
- 🔑 **7 Indexes** for fast queries
- 🔗 **Foreign keys** for data integrity
- 💾 **Transaction support** for consistency

---

## 🚀 First Time Users

### Step 1: Read the Quick Start
```bash
open QUICK_START.md  # Takes 5 minutes
```

### Step 2: Start the System
```bash
docker-compose up -d  # Easiest option
# or follow manual setup in QUICK_START.md
```

### Step 3: Test It Out
```bash
open http://localhost:3000

# Try:
# 1. Check-in a vehicle (ABC123)
# 2. View sessions list
# 3. Check availability
# 4. Check-out the vehicle
```

### Step 4: Review the Code
- Backend services: `backend/src/services/`
- Frontend components: `frontend/src/components/`
- API routes: `backend/src/routes/parkingRoutes.ts`

---

## 💡 Key Concepts

### Pricing Model
```
First 2 hours:    $10/hour  → Max $20
After 2 hours:    $5/hour   → Additional charges
Rounding:         Always up to nearest hour
```

### Fee Examples
| Stay | Calculation | Fee |
|------|-------------|-----|
| 1h | 1 × $10 | $10 |
| 2h | 2 × $10 | $20 |
| 3h | $20 + 1 × $5 | $25 |
| 5h | $20 + 3 × $5 | $35 |

### Key Properties Tracked
- **Car Plate Number** - Vehicle identifier
- **Entry Time** - When vehicle arrived
- **Exit Time** - When vehicle left
- **Elapsed Time** - Current parking duration
- **Total Fee** - Amount owed
- **Amount Paid** - Payments made so far
- **Remaining Fee** - Still owed
- **Parking Availability** - Spaces left

---

## 🔧 Configuration

### Backend Environment (.env)
```env
DB_USER=postgres           # Database user
DB_PASSWORD=postgres       # Database password
DB_HOST=localhost          # Database host
DB_PORT=5432              # Database port
DB_NAME=parking_lot_db    # Database name
PORT=5000                 # API port
NODE_ENV=development      # Environment
```

### Frontend Environment (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api  # Backend URL
```

### Change Parking Lot Capacity
Edit backend and insert:
```sql
INSERT INTO parking_lots (name, capacity) 
VALUES ('Main Lot', 100);  -- Change 100 to your capacity
```

---

## 🧪 Testing

### Via API (cURL)
```bash
# Check-in
curl -X POST http://localhost:5000/api/parking/check-in \
  -H "Content-Type: application/json" \
  -d '{"plate_number":"ABC123"}'

# Get status
curl http://localhost:5000/api/parking/status/ABC123

# Get availability
curl http://localhost:5000/api/parking/availability

# Check-out
curl -X POST http://localhost:5000/api/parking/check-out \
  -H "Content-Type: application/json" \
  -d '{"plate_number":"ABC123"}'
```

### Via Frontend
1. Visit http://localhost:3000
2. Fill out Check-In form with plate number
3. Click "Check In"
4. Click "Details" in sessions list
5. Click "Check Out" form and enter plate
6. Click "Check Out"

---

## 📊 Project Statistics

| Metric | Count |
|--------|-------|
| Total Files | 43 |
| Backend Services | 3 |
| API Endpoints | 6 |
| React Components | 5 |
| Database Tables | 4 |
| Database Indexes | 7 |
| Lines of Code | ~1,400 |
| TypeScript % | 100% |

---

## 🎓 Learning Path

1. **Understand the system** → Read ARCHITECTURE.md (15 min)
2. **Set up locally** → Follow QUICK_START.md (5 min)
3. **Test manually** → Try all features (5 min)
4. **Review code** → Check services and components (20 min)
5. **Customize** → Modify colors, prices, etc. (10 min)
6. **Deploy** → Use Docker for production (5 min)

---

## ✅ Verification Steps

Run these checks to verify everything works:

```bash
# 1. Check Docker containers (if using Docker)
docker ps
# Should see: parking-lot-db, parking-lot-backend, parking-lot-frontend

# 2. Check backend health
curl http://localhost:5000/health
# Should return: {"status":"ok","timestamp":"..."}

# 3. Check database
docker exec parking-lot-db psql -U postgres -d parking_lot_db -c \
  "SELECT * FROM parking_lots LIMIT 1;"
# Should return one row

# 4. Check frontend
curl http://localhost:3000
# Should return HTML page

# 5. Test API
curl -X POST http://localhost:5000/api/parking/check-in \
  -H "Content-Type: application/json" \
  -d '{"plate_number":"TEST123"}'
# Should return session_id
```

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Find and kill process using port 5000
lsof -i :5000
kill -9 <PID>
```

### Database Won't Connect
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check connection
docker exec parking-lot-db psql -U postgres -c "SELECT 1;"
```

### Frontend Can't Reach Backend
```bash
# Check backend is running
curl http://localhost:5000/health

# Check frontend .env has correct URL
cat frontend/.env

# Check CORS is enabled in backend/src/index.ts
```

### Build Errors
```bash
# Clean and rebuild
rm -rf backend/dist node_modules
cd backend && npm install && npm run build

# Same for frontend if needed
rm -rf frontend/node_modules
cd frontend && npm install
```

---

## 📞 File Quick Reference

### Documentation Files
- `README.md` - Full documentation ⭐ Start here for detailed info
- `QUICK_START.md` - 5-minute setup guide ⭐ Start here for quick setup
- `ARCHITECTURE.md` - Technical design overview
- `PROJECT_FILES.md` - Complete file listing
- `IMPLEMENTATION_COMPLETE.md` - What was delivered

### Backend Files
- `backend/package.json` - Dependencies
- `backend/src/index.ts` - Express app
- `backend/src/services/ParkingService.ts` - Core logic ⭐
- `backend/src/services/PaymentService.ts` - Fee calculations ⭐
- `backend/src/routes/parkingRoutes.ts` - API endpoints ⭐
- `backend/src/db/schema.sql` - Database schema ⭐

### Frontend Files
- `frontend/package.json` - Dependencies
- `frontend/src/App.tsx` - Main app
- `frontend/src/components/CheckInForm.tsx` - Check-in UI ⭐
- `frontend/src/components/SessionsList.tsx` - Sessions table ⭐
- `frontend/src/api/parkingAPI.ts` - API client ⭐

### Configuration Files
- `docker-compose.yml` - Docker stack
- `.env` files - Environment variables
- `tsconfig.json` - TypeScript config

---

## 🎉 You're Ready!

You have a complete, production-ready parking lot system!

### Next: 
👉 Read [QUICK_START.md](QUICK_START.md) and run `docker-compose up -d`

### Questions?
- Check the relevant documentation file (see above)
- Review code comments in source files
- Check browser console for frontend errors
- Check terminal logs for backend errors

---

**Happy Parking! 🚗**
