import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import User from '@/lib/models/User';
import PasswordResetToken from '@/lib/models/PasswordResetToken';
import { hashPortalToken } from '@/lib/portal-session-token';
import { forgotPasswordSchema } from '@/lib/portal-validations';
import { sendEmail } from '@/lib/email';
import { escapeHtml } from '@/lib/email-templates';
import { SITE_BASE_URL } from '@/lib/corporate-data';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Valid email required' },
        { status: 400 },
      );
    }

    if (isMongoConfigured()) {
      await dbConnect();
      const user: any = await User.findOne({ email: parsed.data.email }).lean();
      if (user) {
        const rawToken = randomBytes(32).toString('base64url');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await PasswordResetToken.create({
          tokenHash: hashPortalToken(rawToken),
          userId: String(user._id),
          email: user.email,
          expiresAt,
        });

        const resetUrl = `${SITE_BASE_URL}/portal/reset-password?token=${encodeURIComponent(rawToken)}`;

        if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
          try {
            await sendEmail({
              to: user.email,
              subject: 'Password Reset Request — KonkanArabia Portal',
              text: `Dear ${user.name},\n\nReset your KonkanArabia account password using the secure link below (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
              html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;"><h2 style="color:#004e7c;">Password Reset</h2><p>Dear ${escapeHtml(user.name)},</p><p>Click below to set a new password (valid for 1 hour):</p><p><a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 20px;background:#004e7c;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">Reset Password</a></p></div>`,
            });
          } catch (mailErr) {
            console.warn('[Portal] Reset email failed:', mailErr);
          }
        }
      }
    }

    // Generic response regardless of account existence prevents email enumeration
    return NextResponse.json({
      success: true,
      message:
        'If an account matches that email address, password reset instructions have been dispatched.',
    });
  } catch (error) {
    console.error('POST /api/portal/auth/forgot-password error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to process request right now.' },
      { status: 500 },
    );
  }
}
