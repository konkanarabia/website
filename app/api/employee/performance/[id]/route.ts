import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PerformanceReview from '@/lib/models/PerformanceReview';
import PortalNotification from '@/lib/models/PortalNotification';
import { requirePortalRoles } from '@/lib/portal-auth';
import { performanceReviewGradeSchema } from '@/lib/employee-validations';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const reviewer = await requirePortalRoles(['manager', 'hr', 'admin']);
    const { id } = await params;
    const body = await request.json();
    const parsed = performanceReviewGradeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid review input' },
        { status: 400 },
      );
    }

    await dbConnect();
    const rev: any = await PerformanceReview.findById(id);
    if (!rev) {
      return NextResponse.json({ success: false, error: 'Review record not found' }, { status: 404 });
    }

    rev.managerFeedback = parsed.data.managerFeedback;
    rev.rating = parsed.data.rating;
    rev.reviewerName = reviewer.name;
    rev.status = 'reviewed';
    await rev.save();

    await PortalNotification.create({
      userId: rev.userId,
      title: `Performance Review Completed (${rev.cycleLabel})`,
      message: `Reviewed by ${reviewer.name}. View feedback in your Performance panel.`,
      href: '/employee/performance',
    });

    return NextResponse.json({ success: true, review: rev });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Only Managers, HR, or Admins may evaluate reviews.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Review update failed' }, { status: 500 });
  }
}
