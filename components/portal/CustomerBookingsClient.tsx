'use client';

import { useState } from 'react';
import { Calendar, Loader2, Plus, XCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export interface CustomerBookingRecord {
  _id: string;
  bookingRef: string;
  division: string;
  itemTitle: string;
  destination?: string;
  startDate: string;
  endDate?: string;
  travelers: number;
  totalAmountINR: number;
  paidAmountINR: number;
  paymentStatus: string;
  status: string;
  notes?: string;
  createdAt: string;
}

export default function CustomerBookingsClient({
  initialBookings,
}: {
  initialBookings: CustomerBookingRecord[];
}) {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<CustomerBookingRecord[]>(initialBookings);
  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [creating, setCreating] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const [formData, setFormData] = useState({
    division: 'holiday',
    itemTitle: '',
    destination: '',
    startDate: '',
    endDate: '',
    travelers: 2,
    notes: '',
  });

  const activeList = bookings.filter((b) =>
    ['requested', 'quoted', 'confirmed', 'cancellation_requested'].includes(b.status),
  );
  const historyList = bookings.filter((b) => ['completed', 'cancelled'].includes(b.status));
  const displayed = tab === 'active' ? activeList : historyList;

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/portal/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not create booking request');
      }
      setBookings((prev) => [json.booking, ...prev]);
      setFormOpen(false);
      setFormData({
        division: 'holiday',
        itemTitle: '',
        destination: '',
        startDate: '',
        endDate: '',
        travelers: 2,
        notes: '',
      });
      toast({
        title: 'Booking Request Created',
        description: `Reference ${json.booking.bookingRef}`,
      });
    } catch (err: any) {
      toast({
        title: 'Creation Failed',
        description: err?.message || 'Error creating booking request',
        variant: 'destructive',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleCancelRequest = async (id: string) => {
    const res = await fetch(`/api/portal/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request_cancel' }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: json.status } : b)),
      );
      toast({ title: 'Booking status updated', description: json.status });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`px-4 py-2 rounded-xl text-sm font-bold ${
              tab === 'active'
                ? 'bg-[#004e7c] text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            Active &amp; Upcoming ({activeList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-4 py-2 rounded-xl text-sm font-bold ${
              tab === 'history'
                ? 'bg-[#004e7c] text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            Booking History ({historyList.length})
          </button>
        </div>

        <Button onClick={() => setFormOpen((p) => !p)} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl">
          <Plus className="h-4 w-4 mr-1.5" />
          New Booking Request
        </Button>
      </div>

      {formOpen && (
        <form onSubmit={handleCreateBooking} className="bg-white rounded-3xl border border-slate-200 shadow-soft p-6 space-y-4">
          <h2 className="text-lg font-serif font-bold text-slate-900">Create New Booking Request</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-slate-500">Division</label>
              <select
                value={formData.division}
                onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
              >
                <option value="holiday">Holidays &amp; Tours</option>
                <option value="hospitality">Hotels &amp; Resorts</option>
                <option value="pednecar">PedneCar Taxi / Fleet</option>
                <option value="visa">Visa Assistance</option>
                <option value="event">Events &amp; Weddings</option>
                <option value="restaurant">Restaurants &amp; Dining</option>
              </select>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-bold uppercase text-slate-500">Package / Property / Service Name *</label>
              <Input
                value={formData.itemTitle}
                onChange={(e) => setFormData({ ...formData, itemTitle: e.target.value })}
                required
                placeholder="e.g., Dubai 5N Luxury Package / La Casa Royale / MOPA Airport Transfer"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-slate-500">Destination / City</label>
              <Input
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                placeholder="e.g., Goa, Dubai, Malvan"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-slate-500">Start Date *</label>
              <Input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-slate-500">Travelers *</label>
              <Input
                type="number"
                min={1}
                max={200}
                value={formData.travelers}
                onChange={(e) => setFormData({ ...formData, travelers: Number(e.target.value) || 1 })}
                className="h-11 rounded-xl"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500">Notes</label>
            <Textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Room preferences, pickup flight details, meal requests..."
              className="rounded-xl"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={creating} className="bg-[#004e7c] text-white font-bold rounded-xl">
              {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Submit Request
            </Button>
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)} className="rounded-xl">
              Cancel
            </Button>
          </div>
        </form>
      )}

      {displayed.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <Calendar className="h-10 w-10 mx-auto text-slate-300" />
          <p className="font-semibold text-slate-700">No bookings in this view yet.</p>
          <p className="text-xs">Click &ldquo;New Booking Request&rdquo; above to log a trip or stay with our desk.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((b) => (
            <div key={b._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#004e7c]">{b.bookingRef}</span>
                  <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 font-semibold uppercase">
                    {b.division}
                  </span>
                  <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 font-bold uppercase">
                    {b.status.replace('_', ' ')}
                  </span>
                  <span className="rounded-full bg-sky-50 text-[#0066a1] px-2.5 py-0.5 font-bold uppercase">
                    Payment: {b.paymentStatus.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-lg font-serif font-bold text-slate-900">{b.itemTitle}</h3>
                <p className="text-sm text-slate-600">
                  Start: <strong>{b.startDate}</strong> {b.endDate ? `→ ${b.endDate}` : ''} • Guests: <strong>{b.travelers}</strong>
                  {b.totalAmountINR > 0 && ` • Quote: ₹${b.totalAmountINR.toLocaleString('en-IN')}`}
                </p>
              </div>
              {['requested', 'quoted', 'confirmed'].includes(b.status) && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleCancelRequest(b._id)}
                  className="text-red-600 border-red-200 hover:bg-red-50 rounded-xl shrink-0"
                >
                  <XCircle className="h-4 w-4 mr-1.5" />
                  Request Cancellation
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
