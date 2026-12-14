import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SupportTicket from '@/lib/models/SupportTicket';
import { requireCustomerPortalUser } from '@/lib/portal-auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCustomerPortalUser();
    const { id } = await params;
    const body = await request.json();
    const message = String(body?.message || '').trim();

    if (message.length < 3 || message.length > 2000) {
      return NextResponse.json(
        { success: false, error: 'Reply must be between 3 and 2000 characters' },
        { status: 400 },
      );
    }

    await dbConnect();
    const ticket: any = await SupportTicket.findOne({ _id: id, userId: user.id });
    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    ticket.replies.push({
      senderRole: 'customer',
      senderName: user.name,
      message,
      createdAt: new Date(),
    });
    if (ticket.status === 'resolved' || ticket.status === 'closed') {
      ticket.status = 'open';
    }
    await ticket.save();

    return NextResponse.json({ success: true, ticket });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to post reply' }, { status: 500 });
  }
}
