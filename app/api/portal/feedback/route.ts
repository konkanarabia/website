import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import CustomerFeedback from '@/lib/models/CustomerFeedback';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { customerFeedbackSchema } from '@/lib/portal-validations';

export async function GET() {
  try {
    const user = await requireCustomerPortalUser();
    await dbConnect();
    const list = await CustomerFeedback.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, feedbackList: list });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to load feedback' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const body = await request.json();
    const parsed = customerFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid feedback' },
        { status: 400 },
      );
    }

    await dbConnect();
    const created = await CustomerFeedback.create({
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      serviceDivision: parsed.data.serviceDivision,
      rating: parsed.data.rating,
      feedback: parsed.data.feedback,
      status: 'pending',
    });

    return NextResponse.json({ success: true, item: created }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Submission failed' }, { status: 500 });
  }
}
