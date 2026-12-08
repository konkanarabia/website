'use client';

export interface StayLocationMetadata {
  badge: string;
  location: string;
  address: string;
  phone: string;
  checkInTime: string;
  checkOutTime: string;
  mapUrl: string;
  mapEmbedUrl: string;
  availabilityNotes: string;
}

interface StayLocationFieldsProps {
  values: StayLocationMetadata;
  onChange: (field: keyof StayLocationMetadata, value: string) => void;
}

/** Shared optional location, Google Maps, check-in/out, and availability fields for hospitality admin forms. */
export default function StayLocationFields({ values, onChange }: StayLocationFieldsProps) {
  return (
    <div className="mb-8 border border-gray-200 p-5 rounded-xl bg-gray-50/50 space-y-4">
      <h3 className="font-bold text-gray-800 pb-2 border-b border-gray-200">
        Location, Check-In &amp; Google Maps
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Status Badge (Optional)</label>
          <input
            type="text"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="e.g. Upcoming 2027 • 4-Star Eco-Resort"
            value={values.badge}
            onChange={(e) => onChange('badge', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Location Summary</label>
          <input
            type="text"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="e.g. Devbag, Malvan, Sindhudurg, Maharashtra"
            value={values.location}
            onChange={(e) => onChange('location', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Property Phone</label>
          <input
            type="text"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="e.g. +91 77769 58476"
            value={values.phone}
            onChange={(e) => onChange('phone', e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Full Street Address</label>
          <input
            type="text"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="Full street address..."
            value={values.address}
            onChange={(e) => onChange('address', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Check-In Time</label>
          <input
            type="text"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="e.g. 2:00 PM"
            value={values.checkInTime}
            onChange={(e) => onChange('checkInTime', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Check-Out Time</label>
          <input
            type="text"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="e.g. 12:00 PM"
            value={values.checkOutTime}
            onChange={(e) => onChange('checkOutTime', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Google Maps Link</label>
          <input
            type="url"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="https://maps.app.goo.gl/..."
            value={values.mapUrl}
            onChange={(e) => onChange('mapUrl', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Google Maps Embed URL</label>
          <input
            type="url"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="https://www.google.com/maps?q=...&output=embed"
            value={values.mapEmbedUrl}
            onChange={(e) => onChange('mapEmbedUrl', e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Availability &amp; Tariff Notes</label>
          <input
            type="text"
            className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm outline-none bg-white"
            placeholder="Check-in notes, seasonal tariffs, meal plans..."
            value={values.availabilityNotes}
            onChange={(e) => onChange('availabilityNotes', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
