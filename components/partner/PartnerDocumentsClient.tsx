'use client';

import { useState } from 'react';
import { Download, FileUp, FolderCheck, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface PartnerDocItem {
  _id: string;
  title: string;
  docCategory: string;
  fileName: string;
  sizeBytes: number;
  verificationStatus: string;
}

export default function PartnerDocumentsClient({
  initialDocs,
}: {
  initialDocs: PartnerDocItem[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [docs, setDocs] = useState<PartnerDocItem[]>(initialDocs);
  const [title, setTitle] = useState('');
  const [docCategory, setDocCategory] = useState('trade_license');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('docCategory', docCategory);
      fd.append('file', file);

      const res = await fetch('/api/partner/documents', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Upload failed');

      setDocs((prev) => [json.document, ...prev]);
      setTitle('');
      setFile(null);
      toast({ title: tr('Partner Document Uploaded') });
    } catch (err: any) {
      toast({ title: tr('Upload Rejected'), description: err?.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleUpload} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
          <FileUp className="h-5 w-5 text-[#0066a1]" />
          <TranslatedText text="Submit Compliance / KYC File (.pdf, .png, .jpg, .doc, .docx — Max 4 MB)" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tr('Document Title (e.g., GST Certificate / Commercial Permit)')}
            required
          />
          <select
            value={docCategory}
            onChange={(e) => setDocCategory(e.target.value)}
            className="h-10 rounded-md border border-slate-200 px-3 text-sm bg-white"
          >
            <option value="trade_license">{tr('Trade / Business License')}</option>
            <option value="gst">{tr('GST Registration')}</option>
            <option value="tourism_reg">{tr('State Tourism Registration')}</option>
            <option value="vehicle_permit">{tr('Commercial Vehicle / Yellow Plate Permit')}</option>
            <option value="fssai">{tr('FSSAI Culinary License')}</option>
            <option value="kyc_id">{tr('Director / Proprietor KYC')}</option>
            <option value="other">{tr('Other')}</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Input
            type="file"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="max-w-sm bg-slate-50"
          />
          <Button type="submit" disabled={uploading} className="bg-[#004e7c] text-white font-bold rounded-xl px-6">
            {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Submit Document" />}
          </Button>
        </div>
      </form>

      {docs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <FolderCheck className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No KYC documents submitted yet." /></p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((d) => (
            <div key={d._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 font-bold uppercase">
                    <TranslatedText text={d.docCategory.replace('_', ' ')} />
                  </span>
                  <span className="rounded-full bg-amber-50 text-amber-800 px-2 py-0.5 font-bold uppercase">
                    <TranslatedText text={d.verificationStatus} />
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 truncate mt-1">{d.title}</h3>
                <p className="text-xs text-slate-500 truncate">{d.fileName}</p>
              </div>
              <a href={`/api/partner/documents/${d._id}`} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="outline" className="rounded-xl shrink-0">
                  <Download className="h-3.5 w-3.5 mr-1" /> <TranslatedText text="View" />
                </Button>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
