import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import dbConnect from '@/lib/mongodb';
import SupportTicket from '@/lib/models/SupportTicket';
import PortalNotification from '@/lib/models/PortalNotification';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { supportTicketCreateSchema } from '@/lib/portal-validations';

export async function GET() {
  try {
    const user = await requireCustomerPortalUser();
    await dbConnect();
    const tickets = await SupportTicket.find({ userId: user.id })
      .sort({ updatedAt: -1 })
      .lean();
    return NextResponse.json({ success: true, tickets });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to load tickets' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const body = await request.json();
    const parsed = supportTicketCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid ticket details' },
        { status: 400 },
      );
    }

    await dbConnect();
    const ticketRef = `KA-TKT-${randomBytes(3).toString('hex').toUpperCase()}`;
    const ticket = await SupportTicket.create({
      ticketRef,
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      category: parsed.data.category,
      subject: parsed.data.subject,
      priority: parsed.data.priority,
      status: 'open',
      replies: [
        {
          senderRole: 'customer',
          senderName: user.name,
          message: parsed.data.message,
          createdAt: new Date(),
        },
      ],
    });

    await PortalNotification.create({
      userId: user.id,
      title: `Support Ticket Opened (${ticketRef})`,
      message: `We received "${parsed.data.subject}". A support specialist will respond shortly.`,
      href: '/portal/tickets',
    });

    return NextResponse.json({ success: true, ticket }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to create ticket' }, { status: 500 });
  }
}
