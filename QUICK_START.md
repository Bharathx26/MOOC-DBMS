# MOOC DBMS - Quick Start Guide

## Project Structure

```
mooc-dbms/
├── src/                    # React frontend
├── server/                 # Node.js/Express backend (email service)
├── package.json           # Frontend dependencies
└── server/package.json    # Backend dependencies
```

## Prerequisites

- Node.js (v16+)
- npm or bun
- [Mailgun Account](https://www.mailgun.com/) (free tier)

## Quick Start

### 1. Clone and Install Dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
cd ..
```

### 2. Configure Email Service

```bash
# Create backend environment file
cd server
cp .env.example .env

# Edit .env with your Mailgun credentials
# MAILGUN_API_KEY=your_key_here
# MAILGUN_DOMAIN=your_domain_here

cd ..
```

See [server/EMAIL_SERVICE_SETUP.md](server/EMAIL_SERVICE_SETUP.md) for detailed setup instructions.

### 3. Start Frontend (Terminal 1)

```bash
npm run dev
```

Frontend runs on: **http://localhost:8080**

### 4. Start Backend (Terminal 2)

```bash
cd server
npm run dev
```

Backend runs on: **http://localhost:3001**

## Features

✅ **Student Registration** - Welcome email sent automatically  
✅ **Course Enrollment** - Confirmation email sent  
✅ **Password Reset** - Reset link emailed to user  
✅ **Course Updates** - Notifications sent to enrolled students  

## Testing Email Service

### Using cURL

```bash
# Test welcome email
curl -X POST http://localhost:3001/api/emails/send-welcome \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"John Doe"}'

# Test enrollment
curl -X POST http://localhost:3001/api/emails/send-enrollment \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","studentName":"John Doe","courseName":"DBMS 101"}'
```

### Using Frontend Interface

Endpoints are already integrated in:
- `StudentRegister.tsx` - Welcome email
- `StudentDashboard.tsx` - Enrollment confirmation  
- Recovery flows - Password reset emails

## Architecture

```
┌─────────────────────────────────────────────┐
│         Frontend (React + Vite)             │
│      http://localhost:8080                  │
│  - StudentRegister                          │
│  - StudentDashboard                         │
│  - AdminDashboard                           │
└─────────────────────────────────────────────┘
                      ↓
          ┌─────────────────────────┐
          │ API Calls (emailAPI.ts) │
          └─────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│      Backend (Node.js + Express)            │
│       http://localhost:3001                 │
│  - /api/emails/send-welcome                 │
│  - /api/emails/send-enrollment              │
│  - /api/emails/send-password-reset          │
│  - /api/emails/send-course-update           │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│      Mailgun Email Service                  │
│     (Free: 300 emails/day)                  │
└─────────────────────────────────────────────┘
                      ↓
          ┌──────────────────────┐
          │   User's Email       │
          └──────────────────────┘
```

## File Structure

### Frontend Email Service
```
src/
├── services/
│   └── emailAPI.ts          # Email API client
```

### Backend Email Service
```
server/
├── src/
│   ├── config/
│   │   └── mailgun.ts       # Mailgun configuration
│   ├── services/
│   │   └── emailService.ts  # Email sending logic
│   ├── routes/
│   │   └── emails.ts        # Email API endpoints
│   └── index.ts             # Server entry point
├── package.json
├── tsconfig.json
├── .env.example
└── EMAIL_SERVICE_SETUP.md   # Detailed setup guide
```

## Mailgun Setup

1. **Sign up**: https://www.mailgun.com/
2. **Get API Key**: https://app.mailgun.com/app/account/security/api_keys
3. **Create Domain**: Use sandbox domain or verify custom domain
4. **Configure Backend**: Add credentials to `server/.env`

**Free Tier**: 300 emails/day - Perfect for development!

## Build for Production

### Frontend
```bash
npm run build
npm run preview
```

### Backend
```bash
cd server
npm run build
npm start
```

## Environment Variables

### Frontend (`.env.local`)
```
VITE_API_URL=http://localhost:3001
```

### Backend (`server/.env`)
```
MAILGUN_API_KEY=your_api_key
MAILGUN_DOMAIN=your_domain
PORT=3001
FRONTEND_URL=http://localhost:8080
```

## API Documentation

See [server/EMAIL_SERVICE_SETUP.md](server/EMAIL_SERVICE_SETUP.md) for complete API documentation and integration examples.

## Troubleshooting

### Backend not connecting?
- Ensure `VITE_API_URL` is set correctly in frontend `.env.local`
- Check backend is running on port 3001
- Test: `curl http://localhost:3001/health`

### Emails not sending?
- Verify Mailgun API key in `server/.env`
- Check Mailgun logs: https://app.mailgun.com/app/logs
- Ensure domain is verified in Mailgun

### CORS errors?
- Backend has CORS enabled by default
- If issues persist, check backend logs

## Support

- 📖 [Email Service Guide](server/EMAIL_SERVICE_SETUP.md)
- 📧 Mailgun Docs: https://documentation.mailgun.com/
- 💬 Create an issue in the repository

---

**Ready to send emails?** Start with Step 3 above! 🚀
