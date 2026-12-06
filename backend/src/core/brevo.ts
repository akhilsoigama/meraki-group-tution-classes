import { appLogger } from "./logger.js";

interface SendCredentialsParams {
  studentName: string;
  email: string;
  rollNo: string;
  phone: string;
  initialPassword?: string;
  batch?: string;
}

export class BrevoService {
  private get apiKey(): string | undefined {
    return process.env.BREVO_API_KEY;
  }

  private get senderEmail(): string {
    return process.env.BREVO_SENDER_EMAIL || "notifications@merakituition.com";
  }

  private get senderName(): string {
    return process.env.BREVO_SENDER_NAME || "Meraki Group Tuition Classes";
  }

  private get portalUrl(): string {
    return process.env.PORTAL_URL || "http://localhost:3000";
  }

  /**
   * Send Welcome & Credentials Email to newly enrolled student via Brevo REST API
   */
  async sendStudentCredentialsEmail(params: SendCredentialsParams): Promise<boolean> {
    const {
      studentName,
      email,
      rollNo,
      phone,
      initialPassword = "Student@123",
      batch = "Regular Batch",
    } = params;

    if (!this.apiKey) {
      appLogger.warn(
        `[Brevo] Skipped email to '${email}': BREVO_API_KEY is not configured in environment.`
      );
      return false;
    }

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Meraki</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .card { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background: #042f2e; padding: 32px 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0; color: #2dd4bf; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
    .content { padding: 32px 24px; }
    .greeting { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
    .subtext { font-size: 14px; line-height: 1.6; color: #64748b; margin-bottom: 24px; }
    .creds-box { background: #f0fdfa; border: 1.5px solid #ccfbf1; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
    .creds-title { font-size: 12px; font-weight: 700; color: #0d9488; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 14px; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 13.5px; }
    .row:last-child { border-bottom: none; }
    .label { color: #64748b; font-weight: 500; }
    .val { color: #0f172a; font-weight: 700; font-family: monospace; font-size: 14px; }
    .btn-wrap { text-align: center; margin: 28px 0 16px; }
    .btn { display: inline-block; background: #0d9488; color: #ffffff !important; font-weight: 700; font-size: 14px; text-decoration: none; padding: 12px 28px; border-radius: 10px; box-shadow: 0 2px 6px rgba(13, 148, 136, 0.35); }
    .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 24px; text-align: center; font-size: 12px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>Meraki Group Tuition</h1>
      <p>Student Portal Access</p>
    </div>
    <div class="content">
      <div class="greeting">Hello ${studentName}, 👋</div>
      <div class="subtext">
        Welcome to Meraki! Your student account has been successfully registered. You can now access your timetable, daily class tests, worksheets, marks, and fee receipts through our digital portal.
      </div>
      
      <div class="creds-box">
        <div class="creds-title">Your Login Credentials</div>
        <div class="row">
          <span class="label">Roll Number:</span>
          <span class="val">Roll ${rollNo}</span>
        </div>
        <div class="row">
          <span class="label">User ID (Mobile):</span>
          <span class="val">${phone}</span>
        </div>
        <div class="row">
          <span class="label">Default Password:</span>
          <span class="val">${initialPassword}</span>
        </div>
        <div class="row">
          <span class="label">Class / Batch:</span>
          <span class="val">${batch}</span>
        </div>
      </div>

      <div class="btn-wrap">
        <a href="${this.portalUrl}" target="_blank" class="btn">Login to Student Portal &rarr;</a>
      </div>
      
      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 20px;">
        For your security, we recommend changing your password after your first login.
      </p>
    </div>
    <div class="footer">
      Meraki Group Tuition Classes &bull; Dedicated to Academic Excellence<br/>
      Need help? Contact institute faculty or admin office.
    </div>
  </div>
</body>
</html>
    `;

    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": this.apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: this.senderName,
            email: this.senderEmail,
          },
          to: [
            {
              email,
              name: studentName,
            },
          ],
          subject: `Welcome to Meraki - Login Credentials for ${studentName} (Roll ${rollNo})`,
          htmlContent,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        appLogger.error(`[Brevo] Failed to send email to '${email}': Status ${response.status}`, errorBody);
        return false;
      }

      appLogger.info(`[Brevo] Welcome credentials email dispatched successfully to '${email}' (Roll ${rollNo})`);
      return true;
    } catch (err) {
      appLogger.error(`[Brevo] Network error sending email to '${email}'`, err);
      return false;
    }
  }

  /**
   * Send Automatic Daily Fee Due Reminder Email (within 3 days of due date or overdue) via Brevo REST API
   */
  async sendFeeDueReminderEmail(params: {
    studentName: string;
    email: string;
    rollNo: string;
    month: string;
    amountDue: number;
    dueDate: string;
    daysRemaining: number;
    batch?: string;
  }): Promise<boolean> {
    const {
      studentName,
      email,
      rollNo,
      month,
      amountDue,
      dueDate,
      daysRemaining,
      batch,
    } = params;

    if (!this.apiKey) {
      appLogger.warn(
        `[Brevo] Skipped fee reminder email to '${email}': BREVO_API_KEY is not configured.`
      );
      return false;
    }

    const urgencyLabel =
      daysRemaining < 0
        ? `Overdue by ${Math.abs(daysRemaining)} ${Math.abs(daysRemaining) === 1 ? "day" : "days"}`
        : daysRemaining === 0
          ? "Due Today"
          : `Due in ${daysRemaining} ${daysRemaining === 1 ? "day" : "days"}`;

    const formattedDueDate = new Date(`${dueDate}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const formattedAmount = `₹${Math.round(amountDue).toLocaleString("en-IN")}`;
    const accentColor = daysRemaining <= 0 ? "#dc2626" : "#d97706";

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Fee Due Reminder - Meraki Group Tuition</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
    <div style="background: #042f2e; padding: 28px 24px; text-align: center; color: #ffffff;">
      <h1 style="margin: 0; font-size: 20px; font-weight: 800;">Meraki Group Tuition</h1>
      <p style="margin: 6px 0 0; color: #2dd4bf; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Fee Payment Reminder</p>
    </div>
    <div style="padding: 28px 24px;">
      <p style="font-size: 15px; font-weight: 600; margin: 0 0 12px;">Dear Parent / ${studentName},</p>
      <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px;">
        This is a daily gentle reminder that the tuition fee installment for <strong>${month}</strong> is
        <strong style="color: ${accentColor};">${urgencyLabel}</strong>. Daily reminders stop automatically once the payment is recorded.
      </p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 22px; font-size: 13.5px;">
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e2e8f0;">
          <span style="color: #64748b;">Student:</span>
          <strong>${studentName} (Roll ${rollNo})</strong>
        </div>
        ${
          batch
            ? `<div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e2e8f0;">
          <span style="color: #64748b;">Class / Batch:</span>
          <strong>${batch}</strong>
        </div>`
            : ""
        }
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e2e8f0;">
          <span style="color: #64748b;">Installment:</span>
          <strong>${month}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e2e8f0;">
          <span style="color: #64748b;">Due Date:</span>
          <strong style="color: ${accentColor};">${formattedDueDate} (${urgencyLabel})</strong>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0 0;">
          <span style="color: #64748b;">Pending Amount:</span>
          <strong style="font-size: 15px; color: #042f2e;">${formattedAmount}</strong>
        </div>
      </div>
      <div style="text-align: center;">
        <a href="${this.portalUrl}" target="_blank" style="display: inline-block; background: #0d9488; color: #ffffff; font-weight: 700; font-size: 13.5px; text-decoration: none; padding: 11px 24px; border-radius: 10px;">
          View Fee Details in Portal &rarr;
        </a>
      </div>
    </div>
    <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 24px; text-align: center; font-size: 11.5px; color: #94a3b8;">
      Meraki Group Tuition Classes &bull; Kindly ignore if already paid.
    </div>
  </div>
</body>
</html>
    `;

    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": this.apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: this.senderName,
            email: this.senderEmail,
          },
          to: [
            {
              email,
              name: studentName,
            },
          ],
          subject: `Fee Reminder (${urgencyLabel}): ${month} - ${formattedAmount} for ${studentName}`,
          htmlContent,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        appLogger.error(`[Brevo] Fee reminder failed for '${email}': Status ${response.status}`, errorBody);
        return false;
      }

      appLogger.info(`[Brevo] Daily fee reminder email sent to '${email}' for ${studentName} (${month})`);
      return true;
    } catch (err) {
      appLogger.error(`[Brevo] Network error sending fee reminder to '${email}'`, err);
      return false;
    }
  }

  /**
   * Send 6-Digit Password Reset OTP Email via Brevo REST API
   */
  async sendPasswordResetOtpEmail(params: {
    name: string;
    email: string;
    otp: string;
  }): Promise<boolean> {
    const { name, email, otp } = params;

    if (!this.apiKey) {
      appLogger.warn(
        `[Brevo] Skipped password reset OTP email to '${email}': BREVO_API_KEY is not configured.`
      );
      return false;
    }

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Password Reset OTP - Meraki</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
    <div style="background: #042f2e; padding: 24px; text-align: center; color: #ffffff;">
      <h1 style="margin: 0; font-size: 20px; font-weight: 800;">Meraki Group Tuition</h1>
      <p style="margin: 6px 0 0; color: #2dd4bf; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Password Reset Verification</p>
    </div>
    <div style="padding: 28px 24px; text-align: center;">
      <p style="font-size: 15px; font-weight: 600; margin: 0 0 10px;">Hello ${name},</p>
      <p style="font-size: 13.5px; line-height: 1.6; color: #475569; margin: 0 0 22px;">
        Use the 6-digit verification code below to reset your portal password. This code expires in <strong>10 minutes</strong>.
      </p>
      <div style="display: inline-block; background: #f0fdfa; border: 1.5px solid #99f6e4; border-radius: 12px; padding: 14px 28px; margin-bottom: 20px;">
        <span style="font-family: monospace; font-size: 28px; font-weight: 900; letter-spacing: 6px; color: #042f2e;">${otp}</span>
      </div>
      <p style="font-size: 12px; color: #64748b; margin: 0;">
        If you did not request a password reset, please ignore this email or contact institute faculty.
      </p>
    </div>
  </div>
</body>
</html>
    `;

    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": this.apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: this.senderName,
            email: this.senderEmail,
          },
          to: [{ email, name }],
          subject: `${otp} is your Meraki password reset OTP`,
          htmlContent,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        appLogger.error(`[Brevo] OTP email failed for '${email}': Status ${response.status}`, errorBody);
        return false;
      }

      appLogger.info(`[Brevo] Password reset OTP email sent to '${email}'`);
      return true;
    } catch (err) {
      appLogger.error(`[Brevo] Network error sending OTP email to '${email}'`, err);
      return false;
    }
  }
}

export const brevoService = new BrevoService();
