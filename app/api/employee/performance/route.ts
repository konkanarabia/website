import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PerformanceReview from '@/lib/models/PerformanceReview';
import { requirePortalRoles } from '@/lib/portal-auth';
import { performanceSelfSubmitSchema } from '@/lib/employee-validations';

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
    const body = await request.json();
    const parsed = performanceSelfSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid assessment data' },
        { status: 400 },
      );
    }

    await dbConnect();
    const review = await PerformanceReview.create({
      userId: user.id,
      employeeName: user.name,
      department: user.department,
      ...parsed.data,
      status: 'self_submitted',
    });

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Submission failed' }, { status: 500 });
  }
}
