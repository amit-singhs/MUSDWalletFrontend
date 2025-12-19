import logger from '../utils/logger';

export interface NotificationPayload {
  userId: string;
  title: string;
  body: string;
  data?: any;
  type?: 'transaction' | 'refund' | 'payment' | 'system';
}

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface SMSPayload {
  to: string;
  message: string;
}

export class NotificationService {
  /**
   * Send push notification
   * In production, integrate with Firebase Cloud Messaging or similar service
   */
  static async sendPushNotification(payload: NotificationPayload): Promise<void> {
    try {
      // TODO: Integrate with Firebase Cloud Messaging, OneSignal, or similar service
      logger.info(`Push notification sent to user ${payload.userId}: ${payload.title}`);

      // For now, just log the notification
      // In production, you would:
      // 1. Get user's FCM token from database
      // 2. Send notification via FCM
      // 3. Handle delivery status

      // Example FCM integration (pseudo-code):
      // const token = await this.getUserFCMToken(payload.userId);
      // await admin.messaging().send({
      //   token,
      //   notification: {
      //     title: payload.title,
      //     body: payload.body,
      //   },
      //   data: payload.data,
      // });
    } catch (error) {
      logger.error('Push notification error:', error);
    }
  }

  /**
   * Send email notification
   * In production, integrate with SendGrid, AWS SES, or similar service
   */
  static async sendEmail(payload: EmailPayload): Promise<void> {
    try {
      // TODO: Integrate with SendGrid, AWS SES, Mailgun, or similar service
      logger.info(`Email sent to ${payload.to}: ${payload.subject}`);

      // For now, just log the email
      // In production, you would:
      // 1. Use email service API
      // 2. Handle templates
      // 3. Track delivery status

      // Example SendGrid integration (pseudo-code):
      // await sgMail.send({
      //   to: payload.to,
      //   from: 'noreply@bluedollar.com',
      //   subject: payload.subject,
      //   html: payload.html,
      //   text: payload.text,
      // });
    } catch (error) {
      logger.error('Email notification error:', error);
    }
  }

  /**
   * Send SMS notification
   * In production, integrate with Twilio or similar service
   */
  static async sendSMS(payload: SMSPayload): Promise<void> {
    try {
      // TODO: Integrate with Twilio, AWS SNS, or similar service
      logger.info(`SMS sent to ${payload.to}: ${payload.message.substring(0, 50)}...`);

      // For now, just log the SMS
      // In production, you would:
      // 1. Use SMS service API
      // 2. Handle delivery status
      // 3. Respect opt-out preferences

      // Example Twilio integration (pseudo-code):
      // await twilioClient.messages.create({
      //   body: payload.message,
      //   from: '+1234567890',
      //   to: payload.to,
      // });
    } catch (error) {
      logger.error('SMS notification error:', error);
    }
  }

  /**
   * Send transaction notification
   */
  static async notifyTransaction(
    userId: string,
    type: 'sent' | 'received',
    amount: string,
    txHash: string
  ): Promise<void> {
    await this.sendPushNotification({
      userId,
      title: type === 'sent' ? 'Transaction Sent' : 'Transaction Received',
      body: `${type === 'sent' ? 'You sent' : 'You received'} $${amount}`,
      data: {
        type: 'transaction',
        txHash,
        amount,
      },
      type: 'transaction',
    });
  }

  /**
   * Send refund notification
   */
  static async notifyRefund(
    userId: string,
    status: 'requested' | 'approved' | 'rejected' | 'completed',
    amount: string,
    refundId: string
  ): Promise<void> {
    const titles = {
      requested: 'Refund Requested',
      approved: 'Refund Approved',
      rejected: 'Refund Rejected',
      completed: 'Refund Completed',
    };

    const bodies = {
      requested: `Your refund request for $${amount} has been submitted`,
      approved: `Your refund of $${amount} has been approved`,
      rejected: `Your refund request for $${amount} was rejected`,
      completed: `Your refund of $${amount} has been completed`,
    };

    await this.sendPushNotification({
      userId,
      title: titles[status],
      body: bodies[status],
      data: {
        type: 'refund',
        refundId,
        amount,
        status,
      },
      type: 'refund',
    });
  }

  /**
   * Send payment received notification (for merchants)
   */
  static async notifyPaymentReceived(
    userId: string,
    amount: string,
    customerName?: string
  ): Promise<void> {
    await this.sendPushNotification({
      userId,
      title: 'Payment Received',
      body: `Received $${amount}${customerName ? ` from ${customerName}` : ''}`,
      data: {
        type: 'payment',
        amount,
      },
      type: 'payment',
    });
  }

  /**
   * Send welcome email
   */
  static async sendWelcomeEmail(email: string, displayName: string): Promise<void> {
    const html = `
      <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1e3a8a;">Welcome to BlueDollar!</h1>
          <p>Hi ${displayName},</p>
          <p>Thank you for joining BlueDollar, your digital dollar wallet powered by Bitcoin Cash.</p>
          <p>You can now:</p>
          <ul>
            <li>Send and receive money instantly</li>
            <li>Pay at participating merchants</li>
            <li>Earn yield on your savings</li>
            <li>Buy and sell on the P2P marketplace</li>
          </ul>
          <p>Get started by creating your wallet in the app!</p>
          <p>Best regards,<br>The BlueDollar Team</p>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Welcome to BlueDollar!',
      html,
      text: `Welcome to BlueDollar, ${displayName}! Thank you for joining us.`,
    });
  }

  /**
   * Send password reset email
   */
  static async sendPasswordResetEmail(
    email: string,
    resetToken: string,
    resetUrl: string
  ): Promise<void> {
    const html = `
      <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1e3a8a;">Reset Your Password</h1>
          <p>You requested to reset your password for your BlueDollar account.</p>
          <p>Click the button below to reset your password:</p>
          <p style="text-align: center;">
            <a href="${resetUrl}" style="background-color: #1e3a8a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
              Reset Password
            </a>
          </p>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all;">${resetUrl}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Reset Your BlueDollar Password',
      html,
      text: `Reset your password: ${resetUrl}`,
    });
  }
}
