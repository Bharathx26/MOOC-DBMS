import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import emailRoutes from './routes/emails.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/emails', emailRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Email server running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  POST /api/emails/send-welcome');
  console.log('  POST /api/emails/send-enrollment');
  console.log('  POST /api/emails/send-password-reset');
  console.log('  POST /api/emails/send-course-update');
  console.log('  GET  /health');
});
