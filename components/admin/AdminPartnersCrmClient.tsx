'use client';

import { useState } from 'react';
import { CheckCircle2, Download, Send, XCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import {
  reviewPartnerApplicationAdmin,
  assignPartnerEnquiryAdmin,
  replySupportTicketAdmin,
} from '@/app/actions/admin-hub';

export default function AdminPartnersCrmClient({
  initialPartners,
  initialDocs,
  initialTickets,
}: {
  initialPartners: any[];
  initialDocs: any[];
  initialTickets: any[];
}) {
  const { toast } = useToast();
  const [partners, setPartners] = useState(initialPartners);
  const [tickets, setTickets] = useState(initialTickets);
  const [ticketReplyMap, setTicketReplyMap] = useState<Record<string, string>>({});

  const [assignForm, setAssignForm] = useState({
    partnerUserId: initialPartners[0]?.userId || '',
    customerName: '',
    customerContact: '',
    serviceTitle: '',
    requestedDate: '',
    unitsOrGuests: 2,
    notes: '',
  });

  const handleReviewPartner = async (
    partnerId: string,
    decision: 'approved' | 'rejected' | 'under_review',
  ) => {
    const res = await reviewPartnerApplicationAdmin({ partnerId, decision });
    if (res.success) {
      setPartners((prev) =>
        prev.map((p) => (p._id === partnerId ? { ...p, applicationStatus: decision } : p)),
      );
      toast({ title: `Partner Application ${decision}` });
    }
  };

  const handleAssignEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignForm.partnerUserId) return;
    const res = await assignPartnerEnquiryAdmin(assignForm);
    if (res.success) {
      toast({ title: 'Enquiry Routed to Partner', description: res.enquiryRef });
      setAssignForm({
        ...assignForm,
        customerName: '',
        customerContact: '',
        serviceTitle: '',
        notes: '',
      });
    }
  };

  const handleTicketReply = async (ticketId: string, status: 'open' | 'in_progress' | 'resolved' | 'closed') => {
    const res = await replySupportTicketAdmin({
      ticketId,
      status,
      replyMessage: ticketReplyMap[ticketId],
    });
    if (res.success) {
      setTickets((prev) => prev.map((t) => (t._id === ticketId ? { ...t, status } : t)));
      setTicketReplyMap({ ...ticketReplyMap, [ticketId]: '' });
      toast({ title: 'Ticket updated' });
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          Partners, KYC Review &amp; Customer Support CRM
        </h1>
        <p className="text-sm text-gray-500">
          Verify partner onboarding applications, assign B2B enquiries, and resolve support tickets.
        </p>
      </div>

      {/* Partner Review Queue */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900">
          Partner Applications ({partners.length})
        </h2>
        {partners.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            No partner applications submitted yet.
          </div>
        ) : (
          partners.map((p) => {
            const pDocs = initialDocs.filter((d) => d.userId === p.userId);
            return (
              <div key={p._id} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-blue-700">{p.partnerRef}</span>
                      <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-semibold">{p.partnerType}</span>
                      <span className="rounded-full bg-amber-50 text-amber-800 px-2.5 py-0.5 font-bold uppercase">
                        {p.applicationStatus}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mt-1">{p.companyName}</h3>
                    <p className="text-xs text-gray-600">
                      Contact: {p.contactName} ({p.email} • {p.phone}) • {p.city}, {p.country}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => handleReviewPartner(p._id, 'approved')} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Approve Partner
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleReviewPartner(p._id, 'rejected')}>
                      <XCircle className="h-4 w-4 mr-1" /> Reject
                    </Button>
                  </div>
                </div>

                {pDocs.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                    {pDocs.map((doc) => (
                      <a key={doc._id} href={`/api/partner/documents/${doc._id}`} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="text-xs h-8">
                          <Download className="h-3 w-3 mr-1" /> {doc.title}
                        </Button>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Route Enquiry to Partner */}
      {partners.length > 0 && (
        <form onSubmit={handleAssignEnquiry} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Assign Booking / Lead to Partner</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={assignForm.partnerUserId}
              onChange={(e) => setAssignForm({ ...assignForm, partnerUserId: e.target.value })}
              className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
            >
              {partners.map((p) => (
                <option key={p.userId} value={p.userId}>
                  {p.companyName} ({p.partnerType})
                </option>
              ))}
            </select>
            <Input
              value={assignForm.customerName}
              onChange={(e) => setAssignForm({ ...assignForm, customerName: e.target.value })}
              placeholder="Guest Name *"
              required
            />
            <Input
              value={assignForm.customerContact}
              onChange={(e) => setAssignForm({ ...assignForm, customerContact: e.target.value })}
              placeholder="Guest Phone/Email *"
              required
            />
            <Input
              value={assignForm.serviceTitle}
              onChange={(e) => setAssignForm({ ...assignForm, serviceTitle: e.target.value })}
              placeholder="Requested Service *"
              required
            />
            <Input
              type="date"
              value={assignForm.requestedDate}
              onChange={(e) => setAssignForm({ ...assignForm, requestedDate: e.target.value })}
              required
            />
            <Button type="submit">Assign to Partner</Button>
          </div>
        </form>
      )}

      {/* Customer Support Tickets CRM */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900">
          Customer Support Tickets ({tickets.length})
        </h2>
        {tickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            No open customer support tickets.
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-700 mr-2">{t.ticketRef}</span>
                  <span className="font-bold text-gray-900">{t.subject}</span>
                  <p className="text-xs text-gray-500">{t.userName} ({t.userEmail}) • {t.category}</p>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-0.5 text-xs font-bold uppercase">
                  {t.status}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Input
                  value={ticketReplyMap[t._id] || ''}
                  onChange={(e) => setTicketReplyMap({ ...ticketReplyMap, [t._id]: e.target.value })}
                  placeholder="Write official support reply..."
                  className="flex-1 min-w-[200px]"
                />
                <Button size="sm" onClick={() => handleTicketReply(t._id, 'in_progress')}>
                  <Send className="h-3.5 w-3.5 mr-1" /> Reply
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleTicketReply(t._id, 'resolved')}>
                  Mark Resolved
                </Button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
