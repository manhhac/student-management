# Student Management System - Fraud Detection

A complete student management system with built-in fraud detection capabilities using risk scoring, device fingerprinting, IP tracking, and more.

## Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- Zod (validation)
- Argon2 (password hashing)
- JWT (authentication)

**Frontend:**
- React + TypeScript
- Vite
- (To be implemented)

## Features

### Authentication
- Phone number + OTP login
- Password login
- JWT access + refresh tokens
- Token rotation
- Phone verification

### Fraud Detection
- Device fingerprinting
- IP address tracking & geolocation
- GPS location tracking on attendance
- Risk scoring engine (0-100+)
- Blacklist system
- Duplicate detection (same phone/fingerprint/IP/location)

### Admin Panel
- Dashboard statistics
- User management
- Blacklist management
- Payment tracking
- Audit logs
- Risk score monitoring

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Lựa Chọn Deploy: Không Cần Cài Docker!

#### Phương Pháp 1: Sử Dụng Railway (Đơn Giản Nhất)
1. Tạo tài khoản [Railway](https://railway.app/)
2. Kết nối repo GitHub của bạn
3. Tạo services PostgreSQL và Redis trên Railway
4. Cập nhật biến môi trường `DATABASE_URL` và `REDIS_URL`
5. Deploy! Railway sẽ tự động chạy các bước build và migrate.

#### Phương Pháp 2: Sử Dụng Vercel
1. Tạo tài khoản [Vercel](https://vercel.com/)
2. Kết nối repo GitHub
3. Thêm các biến môi trường trên Vercel
4. Để database/redis, dùng các dịch vụ như:
   - Postgres: Supabase / Neon
   - Redis: Upstash

### Quick Start Local (Nếu Muốn Chạy Trên Máy)

1. Cài các dịch vụ cần thiết (hoặc dùng Docker):
```bash
docker-compose up -d
```

2. Cài dependencies:
```bash
cd backend
npm install
```

3. Tạo migration database:
```bash
npx prisma migrate dev --name init
```

4. Khởi động server:
```bash
npm run dev
```

Backend sẽ chạy trên http://localhost:3000

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP & login
- `POST /api/auth/login-password` - Login with password
- `POST /api/auth/refresh-token` - Refresh access token

### Attendance
- `POST /api/attendance/check-in` - Check in (requires auth)
- `GET /api/attendance/my-attendance` - Get my attendance (requires auth)

### Admin
- `GET /api/admin/dashboard-stats` - Get dashboard stats (admin only)
- `GET /api/admin/users` - Get all users (admin only)
- `POST /api/admin/blacklist/add` - Add to blacklist (admin only)
- `POST /api/admin/blacklist/remove` - Remove from blacklist (admin only)
- `GET /api/admin/blacklist` - Get all blacklisted users (admin only)
- `POST /api/admin/users/:userId/payments` - Record payment (admin only)

## Risk Scoring Rules

| Condition | Points |
|-----------|--------|
| Phone matches blacklist | +100 |
| Fingerprint matches blacklist | +50 |
| IP used by multiple accounts (30 days) | +20 |
| IP used by >5 accounts | +30 |
| Attendance within 100m of another user | +15 |

Risk Levels:
- LOW (0-29): Normal access
- MEDIUM (30-59): Review recommended
- HIGH (60-99): Prepaid only
- CRITICAL (100+): Manual verification required

## Development

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## License
MIT
