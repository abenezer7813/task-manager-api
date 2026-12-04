
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    const port = this.configService.getOrThrow<number>('SMTP_PORT');

    this.transporter = nodemailer.createTransport({
      host: this.configService.getOrThrow<string>('SMTP_HOST'),
      port,
      secure: port === 465,
      auth: {
        user: this.configService.getOrThrow<string>('SMTP_USER'),
        pass: this.configService.getOrThrow<string>('SMTP_PASS'),
      },
    });
  }

  async sendWelcomeEmail(to: string, name: string) {
    const safeName = name.replace(
      /[&<>"']/g,
      (character) => {
        const entities: Record<string, string> = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        };

        return entities[character];
      },
    );

    try {
      await this.transporter.sendMail({
        from: this.configService.getOrThrow<string>('SMTP_USER'),
        to,
        subject: 'Welcome!',
        text: `Hello ${name}, welcome to our application!`,
        html: `
          <h2>Welcome, ${safeName}!</h2>
          <p>Thank you for joining our application.</p>
        `,
      });

      return {
        success: true,
        message: 'Welcome email sent successfully',
      };
    } catch (error) {
      this.logger.error(
        'Failed to send welcome email',
        error instanceof Error ? error.stack : undefined,
      );

      return {
        success: false,
        message: 'Unable to send welcome email',
      };
    }
  }
}
