import express from 'express';
import { emailService } from '../services/emailService.js';

const router = express.Router();

// Send welcome email
router.post('/send-welcome', async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({ error: 'Email and name are required' });
    }

    const result = await emailService.sendWelcomeEmail(email, name);
    return res.status(200).json(result);
  } catch (error) {
    return res
      .status(500)
      .json({ error: 'Failed to send email', details: error });
  }
});

// Send enrollment confirmation
router.post('/send-enrollment', async (req, res) => {
  try {
    const { email, studentName, courseName } = req.body;

    if (!email || !studentName || !courseName) {
      return res
        .status(400)
        .json({
          error: 'Email, student name, and course name are required',
        });
    }

    const result = await emailService.sendEnrollmentConfirmation(
      email,
      studentName,
      courseName
    );
    return res.status(200).json(result);
  } catch (error) {
    return res
      .status(500)
      .json({ error: 'Failed to send email', details: error });
  }
});

// Send password reset email
router.post('/send-password-reset', async (req, res) => {
  try {
    const { email, resetToken } = req.body;

    if (!email || !resetToken) {
      return res
        .status(400)
        .json({ error: 'Email and reset token are required' });
    }

    const result = await emailService.sendPasswordResetEmail(email, resetToken);
    return res.status(200).json(result);
  } catch (error) {
    return res
      .status(500)
      .json({ error: 'Failed to send email', details: error });
  }
});

// Send course update notification
router.post('/send-course-update', async (req, res) => {
  try {
    const { email, studentName, courseName, updateTitle, updateDescription } =
      req.body;

    if (
      !email ||
      !studentName ||
      !courseName ||
      !updateTitle ||
      !updateDescription
    ) {
      return res.status(400).json({
        error: 'All fields (email, studentName, courseName, updateTitle, updateDescription) are required',
      });
    }

    const result = await emailService.sendCourseUpdateNotification(
      email,
      studentName,
      courseName,
      updateTitle,
      updateDescription
    );
    return res.status(200).json(result);
  } catch (error) {
    return res
      .status(500)
      .json({ error: 'Failed to send email', details: error });
  }
});

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'Email service is running' });
});

export default router;
