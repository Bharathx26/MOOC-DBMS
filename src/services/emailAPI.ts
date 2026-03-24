const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface EmailResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export const emailAPI = {
  async sendWelcomeEmail(email: string, name: string): Promise<EmailResponse> {
    try {
      const response = await fetch(`${API_URL}/api/emails/send-welcome`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      });
      return await response.json();
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return { success: false, error: 'Failed to send welcome email' };
    }
  },

  async sendEnrollmentConfirmation(
    email: string,
    studentName: string,
    courseName: string
  ): Promise<EmailResponse> {
    try {
      const response = await fetch(`${API_URL}/api/emails/send-enrollment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, studentName, courseName }),
      });
      return await response.json();
    } catch (error) {
      console.error('Error sending enrollment email:', error);
      return { success: false, error: 'Failed to send enrollment email' };
    }
  },

  async sendPasswordReset(
    email: string,
    resetToken: string
  ): Promise<EmailResponse> {
    try {
      const response = await fetch(
        `${API_URL}/api/emails/send-password-reset`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, resetToken }),
        }
      );
      return await response.json();
    } catch (error) {
      console.error('Error sending password reset email:', error);
      return { success: false, error: 'Failed to send password reset email' };
    }
  },

  async sendCourseUpdate(
    email: string,
    studentName: string,
    courseName: string,
    updateTitle: string,
    updateDescription: string
  ): Promise<EmailResponse> {
    try {
      const response = await fetch(`${API_URL}/api/emails/send-course-update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          studentName,
          courseName,
          updateTitle,
          updateDescription,
        }),
      });
      return await response.json();
    } catch (error) {
      console.error('Error sending course update email:', error);
      return { success: false, error: 'Failed to send course update email' };
    }
  },
};
