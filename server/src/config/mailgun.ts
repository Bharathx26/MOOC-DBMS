import Mailgun from 'mailgun.js';
import FormData from 'form-data';

const mailgun = new Mailgun(FormData);

let client: any = null;
try {
  const apiKey = process.env.MAILGUN_API_KEY;
  if (apiKey && apiKey !== 'test_key_placeholder') {
    client = mailgun.client({ username: 'api', key: apiKey });
  } else {
    console.warn('⚠️  Mailgun API key not properly configured. Email service will not work.');
    console.warn('Please set MAILGUN_API_KEY in server/.env file');
    client = null;
  }
} catch (error) {
  console.error('Failed to initialize Mailgun client:', error);
  client = null;
}

export const mailgunClient = client;
export const mailgunDomain = process.env.MAILGUN_DOMAIN || '';
