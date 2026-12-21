import dbConnect from '@/lib/mongodb';
import SupportTicket from '@/lib/models/SupportTicket';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerTicketsClient from '@/components/portal/CustomerTicketsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerTicketsPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();
  const tickets = await SupportTicket.find({ userId: user.id })
    .sort({ updatedAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Support Tickets" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Raise trip amendments, billing enquiries, or visa assistance requests directly with our desk." />
        </p>
      </div>
      <CustomerTicketsClient initialTickets={JSON.parse(JSON.stringify(tickets))} />
    </div>
  );
}
