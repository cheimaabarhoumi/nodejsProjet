const fs = require('fs');
const path = require('path');
const smtpService = require('./smtpService');


const usersData = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../../data/users.json'), 'utf-8')
);



class EmailService {
  
  static getActiveUsers() {
    return usersData.filter(user => 
      user.preferences.notifications && user.preferences.notificationParEmail
    );
  }

 
  static getUsersByGenre(genre) {
    return usersData.filter(user => 
      user.preferences.notifications && 
      user.preferences.notificationParEmail &&
      user.preferences.genresFavoris.includes(genre)
    );
  }

  
  static async sendAvantPremiereNotification(projection, filmInfo) {
    try {
      
      if (!projection.av) {
        console.log('[SEND NOTIFICATION] Error - This projection is not a premiere (av=false)');
        return {
          success: false,
          message: 'Cette projection n\'est pas une avant-première'
        };
      }

      
      let recipients = this.getUsersByGenre(filmInfo.genre || 'Action');
      
      
      if (recipients.length === 0) {
        recipients = this.getActiveUsers();
      }

      if (recipients.length === 0) {
        console.log('[SEND NOTIFICATION] Error - No active users found');
        return {
          success: false,
          message: 'Aucun utilisateur actif',
          recipientsCount: 0
        };
      }

      
      const emailContent = this.prepareEmailContent(projection, filmInfo, recipients);

      
      const emailAddresses = recipients.map(r => r.email);
      const smtpResult = await smtpService.sendBulkEmail(
        emailAddresses,
        emailContent.subject,
        emailContent.html,
        emailContent.text
      );

      console.log(`[SEND NOTIFICATION] Success - ${filmInfo.titre}: ${smtpResult.successCount} emails sent to ${recipients.length} users (genre: ${filmInfo.genre})`);

      return {
        success: smtpResult.success,
        message: `${smtpResult.successCount} email(s) envoyé(s) avec succès`,
        recipientsCount: recipients.length,
        emailsSent: smtpResult.successCount,
        emailsFailed: smtpResult.failureCount,
        recipients: recipients.map(u => ({ id: u.id, email: u.email, nom: u.nom })),
        smtpDetails: smtpResult
      };

    } catch (error) {
      console.error(`[SEND NOTIFICATION] Error - ${error.message}`);
      throw error;
    }
  }

  
  static prepareEmailContent(projection, filmInfo, recipients) {
    const template = {
      subject: ` AVANT-PREMIÈRE EXCLUSIVE: ${filmInfo.titre}`,
      from: 'notifications@cinema.com',
      to: recipients.map(r => r.email),
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
          <div style="background-color: white; border-radius: 8px; padding: 20px; max-width: 600px; margin: 0 auto;">
            
            <h1 style="color: #e50914; text-align: center;"> AVANT-PREMIÈRE EXCLUSIVE</h1>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h2 style="color: #333; margin-top: 0;">${filmInfo.titre}</h2>
              <p><strong>Genre:</strong> ${filmInfo.genre}</p>
              <p><strong>Réalisateur:</strong> ${filmInfo.realisateur || 'N/A'}</p>
              <p><strong>Description:</strong> ${filmInfo.description || 'Un film extraordinaire vous attend!'}</p>
            </div>

            <div style="background-color: #e8f4f8; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #0066cc;"> Détails de la séance</h3>
              <p><strong>Salle:</strong> ${projection.salle_numero}</p>
              <p><strong>Capacité:</strong> ${projection.capacite} places</p>
              <p><strong>Places disponibles:</strong> ${projection.places_disponibles}</p>
              <p style="margin-bottom: 0;"><strong>Type:</strong> <span style="background-color: #e50914; color: white; padding: 2px 8px; border-radius: 3px;">AVANT-PREMIÈRE</span></p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="http://cinema.com/booking/${projection._id}" style="background-color: #e50914; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                RÉSERVER MA PLACE
              </a>
            </div>

            <p style="color: #666; font-size: 12px; text-align: center; margin-top: 20px;">
              Vous recevez cet email car vous avez activé les notifications pour les avant-premières.<br>
              <a href="http://cinema.com/preferences" style="color: #0066cc; text-decoration: none;">Gérer mes préférences</a>
            </p>
          </div>
        </div>
      `,
      text: `
         AVANT-PREMIÈRE EXCLUSIVE: ${filmInfo.titre}
        
        Film: ${filmInfo.titre}
        Genre: ${filmInfo.genre}
        Réalisateur: ${filmInfo.realisateur || 'N/A'}
        
        Détails de la séance:
        Salle: ${projection.salle_numero}
        Capacité: ${projection.capacite} places
        Places disponibles: ${projection.places_disponibles}
        
        Réserver: http://cinema.com/booking/${projection._id}
      `
    };

    return template;
  }

  
  static logEmailSending(emailContent) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      type: 'EMAIL_SENT',
      subject: emailContent.subject,
      from: emailContent.from,
      recipientCount: emailContent.to.length,
      recipients: emailContent.to
    };

    const logPath = path.join(__dirname, '../../downloads/emails.log');
    const logMessage = JSON.stringify(logEntry, null, 2) + '\n---\n';
    
    try {
      fs.appendFileSync(logPath, logMessage, 'utf-8');
    } catch (error) {
      console.error(`[LOG EMAIL] Error - Failed to save email log: ${error.message}`);
    }
  }

  
  static getAllUsers() {
    return usersData;
  }

  
  static getUserById(userId) {
    return usersData.find(user => user.id === userId);
  }
}

module.exports = EmailService;
