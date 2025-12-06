const nodemailer = require('nodemailer');


class SMTPService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  
  initializeTransporter() {
    try {
     
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        this.transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: false, 
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          },
          tls: {
            rejectUnauthorized: false
          }
        });

        console.log('[SMTP SERVICE] Successfully initialized SMTP transporter');
      } else {
        
        console.log('[SMTP SERVICE] SMTP not fully configured - using simulation mode');
        this.transporter = null;
      }
    } catch (error) {
      console.error(`[SMTP SERVICE] Error initializing transporter - ${error.message}`);
      
      this.transporter = null;
    }
  }

  
  async sendEmail(to, subject, html, text = null) {
    try {
      
      if (!this.transporter) {
        return {
          success: true,
          simulation: true,
          message: 'Email simulé (pas de configuration SMTP)',
          to,
          subject
        };
      }

      const mailOptions = {
        from: `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM}>`,
        to,
        subject,
        html,
        text: text || html
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`[SEND EMAIL] Success - Email sent to ${to} with ID: ${info.messageId}`);

      return {
        success: true,
        simulation: false,
        message: 'Email envoyé avec succès',
        messageId: info.messageId,
        to,
        subject
      };
    } catch (error) {
      console.error(`[SEND EMAIL] Error - Failed to send email to ${to}: ${error.message}`);
      return {
        success: false,
        simulation: false,
        message: `Erreur: ${error.message}`,
        to,
        subject
      };
    }
  }

  
  async sendBulkEmail(recipients, subject, html, text = null) {
    try {
      console.log(`[SEND BULK EMAIL] Starting - Sending to ${recipients.length} recipients`);
      const results = [];

      for (const recipient of recipients) {
        const result = await this.sendEmail(recipient, subject, html, text);
        results.push(result);
      }

      const successCount = results.filter(r => r.success).length;
      console.log(`[SEND BULK EMAIL] Success - Sent to ${successCount}/${recipients.length} recipients`);
      return {
        success: true,
        totalSent: results.length,
        successCount,
        failureCount: results.filter(r => !r.success).length,
        results
      };
    } catch (error) {
      console.error(`[SEND BULK EMAIL] Error - ${error.message}`);
      throw error;
    }
  }

  
  async testConnection() {
    try {
      if (!this.transporter) {
        return {
          success: false,
          message: 'SMTP non configuré',
          simulation: true
        };
      }

      await this.transporter.verify();

      return {
        success: true,
        message: 'Connexion SMTP OK',
        simulation: false
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        simulation: false
      };
    }
  }
}

module.exports = new SMTPService();
