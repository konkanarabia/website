import { NextResponse } from 'next/server';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import User from '@/lib/models/User';
import UserSession from '@/lib/models/UserSession';
import PasswordResetToken from '@/lib/models/PasswordResetToken';
import { hashPortalToken } from '@/lib/portal-session-token';
import { hashPassword } from '@/lib/portal-auth';
import { resetPasswordSchema } from '@/lib/portal-validations';
import { formatZodErrors } from '@/lib/validations';

export async function POST(request: Request) {
  try {
    if (!isMongoConfigured()) {
      return NextResponse.json(
        { success: false, error: 'Database unavailable.' },
        { status: 503 },
      );
    }

    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      const errMap = formatZodErrors(parsed.error);
      return NextResponse.json(
        { success: false, error: Object.values(errMap)[0] || 'Invalid reset parameters' },
        { status: 400 },
      );
    }

    await dbConnect();
    const tokenDoc: any = await PasswordResetToken.findOne({
      tokenHash: hashPortalToken(parsed.data.token),
      expiresAt: { $gt: new Date() },
      usedAt: { $exists: false },
    });

    if (!tokenDoc) {
      return NextResponse.json(
        { success: false, error: 'Reset token is invalid or has expired.' },
        { status: 400 },
      );
    }

    await User.updateOne(
      { _id: tokenDoc.userId },
      { $set: { passwordHash: hashPassword(parsed.data.password) } },
    );
    await PasswordResetToken.updateOne(
      { _id: tokenDoc._id },
      { $set: { usedAt: new Date() } },
    );
    // Revoke all existing sessions for security hygiene
    await UserSession.deleteMany({ userId: tokenDoc.userId });

    return NextResponse.json({
      success: true,
      message: 'Your password has been updated. Please sign in cleanly.',
    });
  } catch (error) {
    console.error('POST /api/portal/auth/reset-password error:', error);
    return NextResponse.json(
      { success: false, error: 'Password reset failed.' },
      { status: 500 },
    );
  }
}
