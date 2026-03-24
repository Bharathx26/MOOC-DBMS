import { mailgunClient, mailgunDomain } from '../config/mailgun.js';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export const emailService = {
  async sendEmail(options: EmailOptions) {
    try {
      if (!mailgunClient) {
        console.error('Mailgun client not initialized. Configure MAILGUN_API_KEY in .env');
        return {
          success: false,
          error: 'Email service not configured. Add valid Mailgun credentials to server/.env',
        };
      }

      if (!mailgunDomain) {
        console.error('Mailgun domain not configured');
        return { success: false, error: 'Email service domain not configured' };
      }

      const response = await mailgunClient.messages.create(mailgunDomain, {
        from: `MOOC DBMS <noreply@${mailgunDomain}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || 'Please enable HTML to view this email',
      });

      return { success: true, messageId: response.id };
    } catch (error) {
      console.error('Email sending error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email',
      };
    }
  },

  async sendWelcomeEmail(email: string, name: string) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
            .content { padding: 20px; background: #f9fafb; }
            .button { display: inline-block; padding: 10px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to MOOC DBMS</h1>
            </div>
            <div class="content">
              <p>Hello ${name},</p>
              <p>Thank you for registering with MOOC DBMS! We're excited to have you join our community.</p>
              <p>You can now log in and start exploring our courses on database management systems.</p>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/student-dashboard" class="button">Go to Dashboard</a>
              <p>If you have any questions, feel free to reach out to our support team.</p>
              <p>Happy learning!</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 MOOC DBMS. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Welcome to MOOC DBMS',
      html,
    });
  },

  async sendEnrollmentConfirmation(
    email: string,
    studentName: string,
    courseName: string
  ) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #10b981; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
            .content { padding: 20px; background: #f0fdf4; }
            .course-info { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .button { display: inline-block; padding: 10px 20px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Enrollment Confirmed!</h1>
            </div>
            <div class="content">
              <p>Hi ${studentName},</p>
              <p>Great news! You've successfully enrolled in:</p>
              <div class="course-info">
                <h3>${courseName}</h3>
                <p>Get ready to start learning. Access all course materials from your dashboard.</p>
              </div>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/student-dashboard" class="button">View Course</a>
              <p>We hope you enjoy this course. Happy learning!</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 MOOC DBMS. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: `Enrolled: ${courseName}`,
      html,
    });
  },

  async sendPasswordResetEmail(email: string, resetToken: string) {
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:8080'}/reset-password?token=${resetToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f59e0b; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
            .content { padding: 20px; background: #fffbeb; }
            .button { display: inline-block; padding: 10px 20px; background: #f59e0b; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .warning { color: #d97706; margin: 10px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <p>We received a request to reset your password. Click the button below to set a new password:</p>
              <a href="${resetLink}" class="button">Reset Password</a>
              <p class="warning">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
              <p>If the button above doesn't work, copy and paste this link:</p>
              <p style="word-break: break-all; color: #2563eb;">${resetLink}</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 MOOC DBMS. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Password Reset Request',
      html,
    });
  },

  async sendCourseUpdateNotification(
    email: string,
    studentName: string,
    courseName: string,
    updateTitle: string,
    updateDescription: string
  ) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #7c3aed; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
            .content { padding: 20px; background: #f5f3ff; }
            .update-box { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #7c3aed; }
            .button { display: inline-block; padding: 10px 20px; background: #7c3aed; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Course Update</h1>
            </div>
            <div class="content">
              <p>Hi ${studentName},</p>
              <p>There's a new update in your course <strong>${courseName}</strong>:</p>
              <div class="update-box">
                <h3>${updateTitle}</h3>
                <p>${updateDescription}</p>
              </div>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/student-dashboard" class="button">Check It Out</a>
              <p>Stay tuned for more updates!</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 MOOC DBMS. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: `New Update: ${updateTitle}`,
      html,
    });
  },
};
