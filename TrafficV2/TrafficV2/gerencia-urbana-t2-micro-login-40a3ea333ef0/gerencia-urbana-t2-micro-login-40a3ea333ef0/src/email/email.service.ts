import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EmailService {

  constructor(private readonly mailerService: MailerService) {
    
  }

  async sendUserConfirmation(email: string, name: string, path: string) {
    await this.mailerService.sendMail({
      to: email,
      // from: '"Support Team" <support@example.com>', // override default from
      subject: 'Bienvenido a TrafficsoftV2',
      template: './confirmation', // `.hbs` extension is appended automatically
      context: { // ✏️ filling curly brackets with content
        name:  name,
        path: path
        // url,
      },
    });
  }
}
