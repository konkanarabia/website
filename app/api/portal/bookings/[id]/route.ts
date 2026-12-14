import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import PortalNotification from '@/lib/models/PortalNotification';
import { requireCustomerPortalUser } from '@/lib/portal-auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCustomerPortalUser();
    const { id } = await params;
    const body = await request.json();
    const action = body?.action;

    await dbConnect();
    const booking: any = await Booking.findOne({ _id: id, userId: user.id });
    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    if (action === 'request_cancel') {
      if (booking.status === 'cancelled' || booking.status === 'completed') {
        return NextResponse.json(
          { success: false, error: 'This booking cannot be modified in its current status.' },
          { status: 400 },
        );
      }
      booking.status =
        booking.status === 'requested' ? 'cancelled' : 'cancellation_requested';
      await booking.save();

      await PortalNotification.create({
        userId: user.id,
        title: `Cancellation Update (${booking.bookingRef})`,
        message:
          booking.status === 'cancelled'
            ? 'Your unconfirmed booking request has been cancelled.'
            : 'Cancellation request received. Our reservations team will verify supplier cancellation terms.',
        href: '/portal/bookings',
      });

      return NextResponse.json({ success: true, status: booking.status });
    }

    if (typeof body?.notes === 'string') {
      booking.notes = body.notes.slice(0, 1500);
      await booking.save();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Unsupported action' }, { status: 400 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to update booking' }, { status: 500 });
  }
}
