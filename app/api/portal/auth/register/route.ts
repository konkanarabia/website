import { NextResponse } from 'next/server';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import User from '@/lib/models/User';
import PortalNotification from '@/lib/models/PortalNotification';
import { hashPassword, startPortalSession } from '@/lib/portal-auth';
import { portalRegisterSchema } from '@/lib/portal-validations';
import { formatZodErrors } from '@/lib/validations';
import { sendEmail } from '@/lib/email';
import { escapeHtml } from '@/lib/email-templates';

export async function POST(request: Request) {
  try {
    if (!isMongoConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Registration service unavailable without database.' },
        { status: 503 },
      );
    }

    const body = await request.json();
    const parsed = portalRegisterSchema.safeParse(body);
    if (!parsed.success) {
      const errMap = formatZodErrors(parsed.error);
      return NextResponse.json(
        {
          success: false,
          error: Object.values(errMap)[0] || 'Invalid registration data',
          fieldErrors: errMap,
        },
        { status: 400 },
      );
    }

    const { name, email, phone, city, country, password } = parsed.data;
    await dbConnect();

    const existing = await User.findOne({ email: email.toLowerCase() }).select('_id').lean();
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists. Please sign in.' },
        { status: 409 },
      );
    }

    // Security invariant: public customer registration ALWAYS forces role: 'customer' & status: 'active'
    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      phone: phone || undefined,
      city: city || undefined,
      country: country || undefined,
      passwordHash: hashPassword(password),
      role: 'customer',
      status: 'active',
      emailVerified: false,
      lastLoginAt: new Date(),
    });

    await PortalNotification.create({
      userId: String(newUser._id),
      title: 'Welcome to KonkanArabia Customer Portal',
      message:
        'Manage holiday booking requests, upload travel documents securely, track invoices, and reach our travel desk anytime.',
      href: '/portal/bookings',
    });

    await startPortalSession(String(newUser._id), 'customer');

    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      try {
        await sendEmail({
          to: newUser.email,
          subject: 'Welcome to KonkanArabia Customer Portal',
          text: `Dear ${newUser.name},\n\nYour KonkanArabia Customer Portal account is ready. Sign in anytime at https://konkanarabiahospitalitygroup.com/portal.\n\nWarm regards,\nKonkanArabia Hospitality Group`,
          html: `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;"><h2 style="color:#004e7c;">Welcome to KonkanArabia</h2><p>Dear ${escapeHtml(newUser.name)},</p><p>Your customer portal account is active. You can now save holiday packages, track quotes, upload travel documents, and download invoices directly online.</p></div>`,
        });
      } catch {
        // Welcome email failure must not block account creation
      }
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          id: String(newUser._id),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST /api/portal/auth/register error:', error);
    return NextResponse.json(
      { success: false, error: 'Registration failed. Please try again.' },
      { status: 500 },
    );
  }
}
