'use client';

import { useState } from 'react';
import { Download, FileUp, FolderOpen, Loader2, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface TravelDocRecord {
  _id: string;
  title: string;
  docType: string;
  bookingRef?: string;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
}

export default function CustomerDocumentsClient({
  initialDocs,
}: {
  initialDocs: TravelDocRecord[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [docs, setDocs] = useState<TravelDocRecord[]>(initialDocs);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('passport');
  const [bookingRef, setBookingRef] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) {
      toast({ title: tr('Enter document title and select a file'), variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('docType', docType);
      fd.append('bookingRef', bookingRef.trim());
      fd.append('file', file);

      const res = await fetch('/api/portal/documents', {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Upload failed');
      }
      setDocs((prev) => [json.document, ...prev]);
      setTitle('');
      setBookingRef('');
      setFile(null);
      toast({ title: tr('Document securely uploaded') });
    } catch (err: any) {
      toast({
        title: tr('Upload Rejected'),
        description: err?.message || tr('Unable to upload file'),
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/portal/documents/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setDocs((prev) => prev.filter((d) => d._id !== id));
      toast({ title: tr('Document deleted') });
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleUpload} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
          <FileUp className="h-5 w-5 text-[#0066a1]" />
          <TranslatedText text="Upload Travel Document (.pdf, .png, .jpg, .doc, .docx — Max 4 MB)" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Document Label *" /></label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder={tr('e.g., Passport Front Page')}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Category" /></label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="passport">{tr('Passport Copy')}</option>
              <option value="visa">{tr('Visa Copy')}</option>
              <option value="id_card">{tr('Government ID Card')}</option>
              <option value="flight_ticket">{tr('Flight Ticket')}</option>
              <option value="hotel_voucher">{tr('Hotel Voucher')}</option>
              <option value="insurance">{tr('Travel Insurance')}</option>
              <option value="other">{tr('Other')}</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Booking Ref (Optional)" /></label>
            <Input
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
              placeholder="KA-BK-..."
              className="h-11 rounded-xl font-mono text-xs"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <Input
            type="file"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="max-w-sm bg-slate-50"
          />
          <Button type="submit" disabled={uploading} className="bg-[#004e7c] text-white font-bold rounded-xl px-6 h-11">
            {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Upload Document" />}
          </Button>
        </div>
      </form>

      {docs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <FolderOpen className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="Your document vault is empty." /></p>
          <p className="text-xs"><TranslatedText text="Files uploaded here are strictly private to your account session." /></p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => (
            <div key={doc._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                  <TranslatedText text={doc.docType.replace('_', ' ')} />
                </span>
                <h3 className="font-bold text-slate-900 truncate mt-1">{doc.title}</h3>
                <p className="text-xs text-slate-500 truncate">
                  {doc.fileName} • {Math.round((doc.sizeBytes || 0) / 1024)} KB
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <a href={`/api/portal/documents/${doc._id}`} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="rounded-xl">
                    <Download className="h-3.5 w-3.5 mr-1" /> <TranslatedText text="Download" />
                  </Button>
                </a>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(doc._id)} className="text-red-600 hover:bg-red-50 rounded-xl">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
