import { NextResponse } from 'next/server';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import User from '@/lib/models/User';
import { verifyPassword, startPortalSession } from '@/lib/portal-auth';
import { portalLoginSchema } from '@/lib/portal-validations';
import { allowLoginAttempt } from '@/lib/login-throttle';
import { clientIpFromHeaders } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const ip = clientIpFromHeaders(request.headers);
    if (!(await allowLoginAttempt(`portal:${ip}`))) {
      return NextResponse.json(
        { success: false, error: 'Too many failed login attempts. Please try again later.' },
        { status: 429 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Authentication service is unavailable.' },
        { status: 503 },
      );
    }

    const body = await request.json();
    const parsed = portalLoginSchema.safeParse({
      email: body?.email,
      password: body?.password,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid credentials' },
        { status: 400 },
      );
    }

    await dbConnect();
    const user: any = await User.findOne({ email: parsed.data.email })
      .select('+passwordHash')
      .lean();

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' },
        { status: 401 },
      );
    }

    if (user.status === 'pending') {
      return NextResponse.json(
        {
          success: false,
          error: 'Your account is currently awaiting administrative approval.',
        },
        { status: 403 },
      );
    }
    if (user.status === 'suspended') {
      return NextResponse.json(
        {
          success: false,
          error: 'This account is suspended. Please contact support.',
        },
        { status: 403 },
      );
    }

    const portalContext = body?.portalContext;
    if (
      portalContext === 'employee' &&
      !['employee', 'manager', 'hr', 'admin'].includes(user.role)
    ) {
      return NextResponse.json(
        { success: false, error: 'This login is restricted to Employee / HR / Manager accounts.' },
        { status: 403 },
      );
    }
    if (
      portalContext === 'partner' &&
      !['partner', 'admin'].includes(user.role)
    ) {
      return NextResponse.json(
        { success: false, error: 'This login is restricted to approved Partner accounts.' },
        { status: 403 },
      );
    }
    if (
      portalContext === 'customer' &&
      !['customer', 'admin'].includes(user.role)
    ) {
      return NextResponse.json(
        { success: false, error: 'This login is restricted to Customer portal accounts.' },
        { status: 403 },
      );
    }

    await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
    await startPortalSession(String(user._id), user.role);

    return NextResponse.json({
      success: true,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('POST /api/portal/auth/login error:', error);
    return NextResponse.json(
      { success: false, error: 'Login failed. Please try again.' },
      { status: 500 },
    );
  }
}
