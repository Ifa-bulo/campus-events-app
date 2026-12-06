import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
    : null;

  async sendEventUpdated(recipient: string, eventTitle: string): Promise<void> {
    if (!this.transporter) {
      this.logger.warn('SMTP is not configured; event update email was skipped.');
      return;
    }
    const safeTitle = eventTitle.replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[char] as string));
    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: recipient,
      subject: `Your campus event was updated`,
      text: `The event "${eventTitle}" was updated by an administrator.`,
      html: `<p>The event <strong>${safeTitle}</strong> was updated by an administrator.</p>`,
    });
  }
}
