# 🏗️ Architecture & Design Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React 18)                      │
│  ┌─────────────┬──────────────┬────────────┬──────────────┐ │
│  │ Check-In    │ Check-Out    │ Availability │ Sessions     │ │
│  │ Form        │ Form         │ Card         │ List         │ │
│  └─────────────┴──────────────┴────────────┴──────────────┘ │
│           ↓ (Axios HTTP Client)                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   Backend (Express.js)                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              REST API Routes                        │  │
│  │  /check-in  /check-out  /status  /availability     │  │
│  │  /sessions  /payment                               │  │
│  └──────────────────────────────────────────────────────┘  │
│           ↓                                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Business Logic Services                │  │
│  │  • ParkingService        - Core operations         │  │
│  │  • PaymentService        - Fee calculations         │  │
│  │  • AvailabilityService   - Space tracking          │  │
│  └──────────────────────────────────────────────────────┘  │
│           ↓ (SQL Queries)                                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│               Database (PostgreSQL)                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ parking_lots  │ vehicles  │ parking_sessions │ payments  │ │
│  ├───────────────┼───────────┼──────────────────┼───────────┤ │
│  │ • id          │ • id      │ • id             │ • id      │ │
│  │ • name        │ • plate   │ • vehicle_id     │ • session_id │ │
│  │ • capacity    │ • created │ • entry_time     │ • amount  │ │
│  │ • created     │           │ • exit_time      │ • method  │ │
│  │               │           │ • amount_paid    │ • created │ │
│  │               │           │ • remaining_fee  │           │ │
│  │               │           │ • status         │           │ │
│  └───────────────┴───────────┴──────────────────┴───────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```
App (Main Component)
├── Header
├── Main Container
│   ├── Top Section
│   │   ├── Forms Container
│   │   │   ├── CheckInForm
│   │   │   └── CheckOutForm
│   │   └── AvailabilityContainer
│   │       └── AvailabilityCard
│   └── Bottom Section
│       └── SessionsList
│           └── SessionDetail (Modal)
└── Footer
```

### Service Layer

```
Backend Services
├── ParkingService
│   ├── checkIn(plate, lotId)
│   ├── checkOut(plate)
│   ├── getSessionByPlate(plate)
│   ├── getActiveSessions(lotId)
│   ├── recordPayment(sessionId, amount)
│   └── getCurrentFee(plate)
│
├── PaymentService
│   ├── calculateFee(entry, exit) - Tiered pricing
│   ├── calculateRemainingFee(total, paid)
│   └── getRateBreakdown(hours) - Display breakdown
│
└── AvailabilityService
    ├── getAvailableSpaces(lotId)
    ├── getOccupiedSpaces(lotId)
    ├── getCapacity(lotId)
    └── getAvailabilityDetails(lotId)
```

## Data Flow

### Check-In Flow
```
User Input (Plate Number)
    ↓
CheckInForm Component
    ↓
axios POST → /api/parking/check-in
    ↓
Backend Route Handler
    ↓
ParkingService.checkIn()
    ├── Validate plate not already parked
    ├── Check availability
    ├── Get or create vehicle
    └── Create parking session
    ↓
Database Insert (parking_sessions)
    ↓
Return session_id + details
    ↓
Update UI (SessionsList refreshes)
```

### Fee Calculation Flow
```
ElapsedTime (entry_time → current_time)
    ↓
PaymentService.calculateFee(entry, exit)
    ├── Calculate duration in hours
    ├── Round up partial hours
    └── Apply tiered pricing
    │   ├── 0-2 hours: $10/hour
    │   └── 2+ hours: $20 + $5/hour
    ↓
Return {totalFee, remainingFee}
    ↓
Frontend displays updated fees in real-time
```

### Check-Out Flow
```
User Input (Plate Number)
    ↓
CheckOutForm Component
    ↓
axios POST → /api/parking/check-out
    ↓
Backend Route Handler
    ↓
ParkingService.checkOut()
    ├── Find active session
    ├── Calculate exit time & duration
    ├── PaymentService.calculateFee()
    └── Update session (status='completed')
    ↓
Database Update
    ↓
Return session with fees
    ↓
UI updated: session moved to history
```

## Pricing Engine

### Tiered Pricing Algorithm

```typescript
calculateFee(entryTime, exitTime) {
    1. Calculate duration in hours
    2. Round up to nearest hour
    
    if (hours ≤ 2) {
        totalFee = hours × $10
    } else {
        totalFee = (2 × $10) + ((hours - 2) × $5)
        totalFee = $20 + ((hours - 2) × $5)
    }
    
    return {
        totalFee,
        remainingFee: totalFee (initially)
    }
}
```

### Examples
```
1 hour:  $10
2 hours: $20
3 hours: $25 ($20 + 1 × $5)
4 hours: $30 ($20 + 2 × $5)
5 hours: $35 ($20 + 3 × $5)
```

## Database Design

### Schema Relationships

```
parking_lots (1)
    ↓
    ├── (1 to many) parking_sessions
    │       ↓
    │       ├── vehicle_id (FK) → vehicles
    │       └── (1 to many) payment_records
    └── ...

vehicles (1)
    └── (1 to many) parking_sessions
```

### Indexes for Performance

```
Index on vehicles.plate_number
    → Fast lookup for duplicate check-in prevention

Index on parking_sessions.vehicle_id
    → Fast session lookup by vehicle

Index on parking_sessions.parking_lot_id
    → Fast query for lot statistics

Index on parking_sessions.status
    → Fast filtering for active sessions

Index on payment_records.parking_session_id
    → Fast payment history lookup
```

## REST API Design

### RESTful Endpoints

| Method | Endpoint | Purpose | Returns |
|--------|----------|---------|---------|
| POST | /check-in | Check-in vehicle | Session object |
| POST | /check-out | Check-out vehicle | Session with fees |
| GET | /status/:plate | Get session info | Session details |
| GET | /availability | Lot availability | Availability stats |
| GET | /sessions | All active sessions | Sessions array |
| POST | /payment | Record payment | Confirmation |

### Error Handling

```
400 Bad Request
    - Missing required fields
    - Invalid plate format
    - Duplicate check-in
    - Parking lot full

404 Not Found
    - Vehicle not parked
    - Session not found

500 Server Error
    - Database connection error
    - Unexpected error
```

## State Management

### Frontend State

```
App Component
├── refreshKey (trigger updates)
└── Individual Component State
    ├── CheckInForm: plateNumber, loading, error, success
    ├── CheckOutForm: plateNumber, loading, error, success
    ├── SessionsList: sessions, loading, error, selectedPlate, searchTerm
    ├── AvailabilityCard: availability, loading, error
    └── SessionDetail: status, loading, error
```

### Data Refresh Strategy

```
Initial Load
    ↓
Component mounts → Fetch from API
    ↓
Set auto-refresh interval (30 seconds)
    ↓
Interval triggers fetch
    ↓
Update state with new data
    ↓
Re-render with updated info

User Action (Check-in/out)
    ↓
Trigger parent component refresh
    ↓
Manual refresh all related components
    ↓
Immediate UI update
```

## Security Considerations

### Backend Security
- Input validation on all endpoints
- SQL injection prevention (parameterized queries)
- CORS enabled for frontend domain
- Error messages don't expose sensitive data

### Frontend Security
- API URL from environment variable
- No credentials stored in client
- XSS protection via React

### Database Security
- Credentials in .env (not committed)
- Foreign key constraints enforced
- Transactions for data consistency

## Performance Optimizations

### Database Level
- Indexes on frequently queried columns
- Efficient query design (no N+1 queries)
- Connection pooling (pg.Pool)

### Application Level
- Service layer caching (if needed)
- Minimal data transfer
- Real-time updates (not constant polling)

### Frontend Level
- Component lazy loading (future enhancement)
- CSS modules for scoped styles
- Efficient re-renders

## Error Handling Strategy

### Backend
```
Route → Try/Catch
    ├── Validation errors → 400
    ├── Not found errors → 404
    ├── Database errors → 500
    └── Retry logic for transient failures
```

### Frontend
```
API Call
    ├── Success → Update state
    ├── Error → Display error message
    ├── Retry logic (manual button)
    └── Graceful degradation
```

## Scalability Considerations

### Current Design
- Single parking lot (hardcoded ID = 1)
- In-memory session storage (database)
- No caching layer

### Future Enhancements
- Multi-tenant support (multiple parking lots)
- Redis caching for availability
- Session pagination
- Load balancing for backend
- Database replication

---

## Testing Strategy

### Unit Tests
- PaymentService fee calculations
- Availability calculations
- Data validation

### Integration Tests
- Check-in/check-out flow
- Payment recording
- Availability updates

### E2E Tests
- Complete user flows
- Error scenarios
- Performance testing

---

## Deployment Architecture

### Development
```
Frontend: npm start (port 3000)
Backend: npm run dev (port 5000)
Database: Local PostgreSQL (port 5432)
```

### Production (Docker)
```
Frontend: nginx (port 3000)
Backend: Node.js (port 5000)
Database: PostgreSQL (port 5432)
```

---

## Code Organization Principles

### Separation of Concerns
- Routes handle HTTP
- Services handle business logic
- Types define contracts
- Components handle UI

### Reusability
- API client abstracted into separate module
- Services are independent
- Components are composable

### Maintainability
- TypeScript for type safety
- Clear naming conventions
- Documentation and comments
- Test coverage

---

This architecture ensures scalability, maintainability, and performance while keeping the codebase clean and organized.
