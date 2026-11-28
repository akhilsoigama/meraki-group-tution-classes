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
          <span class="val">#${rollNo}</span>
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
          subject: `Welcome to Meraki - Login Credentials for ${studentName} (Roll #${rollNo})`,
          htmlContent,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        appLogger.error(`[Brevo] Failed to send email to '${email}': Status ${response.status}`, errorBody);
        return false;
      }

      appLogger.info(`[Brevo] Welcome credentials email dispatched successfully to '${email}' (Roll #${rollNo})`);
      return true;
    } catch (err) {
      appLogger.error(`[Brevo] Network error sending email to '${email}'`, err);
      return false;
    }
  }
}

export const brevoService = new BrevoService();
