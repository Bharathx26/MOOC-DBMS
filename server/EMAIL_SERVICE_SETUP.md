# Email Service Setup Guide

## Overview
The MOOC DBMS project now includes an email service for sending notifications to users. The service uses **Mailgun** (free tier) as the email provider.

## Architecture

```
Frontend (http://localhost:8080)
    ↓
Node.js/Express Backend (http://localhost:3001)
    ↓
Mailgun Email Service
    ↓
User's Email
```

## Features

- **Welcome Email**: Sent when a user registers
- **Enrollment Confirmation**: Sent when a student enrolls in a course
- **Password Reset**: Sent when user requests password reset
- **Course Updates**: Sent when there's a new update in an enrolled course

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Mailgun Account** (free tier available)
   - Sign up at: https://www.mailgun.com/
   - Get your API key from: https://app.mailgun.com/app/account/security/api_keys
   - Get a verified Mailgun domain

## Step 1: Set Up Mailgun

1. Go to https://www.mailgun.com/ and create a free account
2. Navigate to **API Keys** section and copy your API key
3. In the **Domains** section, create or verify a domain
   - Free tier: Use sandbox domain (e.g., `mg.sandboxXXX.mailgun.org`)
   - Or configure a custom domain
4. Copy your domain name

## Step 2: Configure Backend Environment

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Edit `.env` and add your Mailgun credentials:
   ```
   MAILGUN_API_KEY=your_mailgun_api_key_here
   MAILGUN_DOMAIN=your_mailgun_domain_here
   PORT=3001
   FRONTEND_URL=http://localhost:8080
   ```

   Example with sandbox domain:
   ```
   MAILGUN_API_KEY=key-xxxxx
   MAILGUN_DOMAIN=mg.sandbox12345.mailgun.org
   PORT=3001
   FRONTEND_URL=http://localhost:8080
   ```

## Step 3: Install Backend Dependencies

```bash
cd server
npm install
```

## Step 4: Start the Email Server

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

The server will start on `http://localhost:3001`

## Step 5: Verify Setup

Test the health endpoint:
```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "Server is running",
  "timestamp": "2026-03-24T..."
}
```

## API Endpoints

All endpoints require `POST` requests with JSON body.

### 1. Send Welcome Email
```http
POST /api/emails/send-welcome
Content-Type: application/json

{
  "email": "student@example.com",
  "name": "John Doe"
}
```

Response:
```json
{
  "success": true,
  "messageId": "12345@mg.sandbox.mailgun.org"
}
```

### 2. Send Enrollment Confirmation
```http
POST /api/emails/send-enrollment
Content-Type: application/json

{
  "email": "student@example.com",
  "studentName": "John Doe",
  "courseName": "Introduction to DBMS"
}
```

### 3. Send Password Reset
```http
POST /api/emails/send-password-reset
Content-Type: application/json

{
  "email": "student@example.com",
  "resetToken": "unique_reset_token_here"
}
```

### 4. Send Course Update Notification
```http
POST /api/emails/send-course-update
Content-Type: application/json

{
  "email": "student@example.com",
  "studentName": "John Doe",
  "courseName": "Introduction to DBMS",
  "updateTitle": "New Lecture Available",
  "updateDescription": "Learn about ACID properties in the new lecture"
}
```

## Frontend Integration

### Using the Email Service in React

```typescript
import { emailAPI } from '@/services/emailAPI';

// Send welcome email
const result = await emailAPI.sendWelcomeEmail('user@example.com', 'John Doe');
if (result.success) {
  toast.success('Welcome email sent!');
} else {
  toast.error(result.error);
}

// Send enrollment confirmation
const result = await emailAPI.sendEnrollmentConfirmation(
  'user@example.com',
  'John Doe',
  'Database Design'
);

// Send password reset
const result = await emailAPI.sendPasswordReset(
  'user@example.com',
  'reset_token_123'
);

// Send course update
const result = await emailAPI.sendCourseUpdate(
  'user@example.com',
  'John Doe',
  'DBMS Fundamentals',
  'Quiz Available',
  'New quiz on normalization is now available'
);
```

## Example Integration Points

### 1. Student Registration
```typescript
// In StudentRegister.tsx
import { emailAPI } from '@/services/emailAPI';

const handleRegister = async (formData) => {
  // ... registration logic
  await emailAPI.sendWelcomeEmail(formData.email, formData.name);
};
```

### 2. Course Enrollment
```typescript
// In StudentDashboard.tsx or course page
const handleEnroll = async (course) => {
  // ... enrollment logic
  await emailAPI.sendEnrollmentConfirmation(
    userEmail,
    userName,
    course.name
  );
};
```

### 3. Password Reset
```typescript
// In login flow
const handleForgotPassword = async (email) => {
  const resetToken = generateToken(); // Generate unique token
  await emailAPI.sendPasswordReset(email, resetToken);
};
```

### 4. Admin Course Updates
```typescript
// In AdminDashboard.tsx
const notifyStudents = async (course) => {
  for (const student of course.enrolledStudents) {
    await emailAPI.sendCourseUpdate(
      student.email,
      student.name,
      course.name,
      'New Content Available',
      'Check out the latest lecture on normalization'
    );
  }
};
```

## Troubleshooting

### Email not sending?

1. **Check Mailgun credentials**
   - Verify API key is correct
   - Ensure domain is verified in Mailgun

2. **Backend not running**
   ```bash
   curl http://localhost:3001/health
   ```

3. **CORS issues**
   - Backend includes CORS middleware
   - Ensure `FRONTEND_URL` is correct in backend

4. **Check logs**
   - Backend logs in terminal
   - Mailgun activity logs: https://app.mailgun.com/app/logs

### Test Response Code 403?
- This usually means your Mailgun API key is incorrect or expired
- Get a new key from: https://app.mailgun.com/app/account/security/api_keys

### Domain verification?
- Use the sandbox domain initially
- Later, verify a custom domain in Mailgun dashboard

## Free Tier Limits

- **300 emails/day** (free tier)
- Perfect for development and testing
- Scale up to paid plan when needed

## Next Steps

1. Copy the [Frontend Integration Examples](#frontend-integration) into your components
2. Update StudentRegister, StudentDashboard, and AdminDashboard components
3. Test email sending in development
4. Deploy both frontend and backend

## Need Help?

- **Mailgun Docs**: https://documentation.mailgun.com/
- **Project Issues**: Create an issue in the repository

---

Happy coding! 🚀
