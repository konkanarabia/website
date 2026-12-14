import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import dbConnect from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import PortalNotification from '@/lib/models/PortalNotification';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { customerBookingRequestSchema } from '@/lib/portal-validations';

export async function GET() {
  try {
    const user = await requireCustomerPortalUser();
    await dbConnect();
    const bookings = await Booking.find({ userId: user.id }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, bookings });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to load bookings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const body = await request.json();
    const parsed = customerBookingRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid booking request' },
        { status: 400 },
      );
    }

    await dbConnect();
    const bookingRef = `KA-BK-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;

    const booking = await Booking.create({
      bookingRef,
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      ...parsed.data,
      status: 'requested',
      paymentStatus: 'unpaid',
      totalAmountINR: 0,
      paidAmountINR: 0,
    });

    await PortalNotification.create({
      userId: user.id,
      title: `Booking Request Created (${bookingRef})`,
      message: `Your request for "${parsed.data.itemTitle}" starting ${parsed.data.startDate} has been logged with our travel desk.`,
      href: '/portal/bookings',
    });

    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Booking request failed' }, { status: 500 });
  }
}
