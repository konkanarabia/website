'use client';

import { useState } from 'react';
import { Download, FileUp, FolderClosed, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface EmpDocItem {
  _id: string;
  userId: string;
  uploadedByName: string;
  title: string;
  category: string;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
}

export default function EmployeeDocumentsClient({
  initialDocs,
  staffOptions,
  canUploadForOthers,
}: {
  initialDocs: EmpDocItem[];
  staffOptions: { id: string; name: string }[];
  canUploadForOthers: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [docs, setDocs] = useState<EmpDocItem[]>(initialDocs);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('id_proof');
  const [targetUserId, setTargetUserId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('category', category);
      if (targetUserId) fd.append('targetUserId', targetUserId);
      fd.append('file', file);

      const res = await fetch('/api/employee/documents', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Upload failed');
      }
      setDocs((prev) => [json.document, ...prev]);
      setTitle('');
      setFile(null);
      toast({ title: tr('Employee Document Uploaded') });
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
          <TranslatedText text="Upload HR / Staff Document (.pdf, .doc, .docx, images — Max 4 MB)" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tr('Document Title (e.g., PAN / ID Card / Signed NDA)')}
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-md border border-slate-200 px-3 text-sm bg-white"
          >
            <option value="id_proof">{tr('ID / Address Proof')}</option>
            <option value="offer_letter">{tr('Offer / Appointment Letter')}</option>
            <option value="policy_ack">{tr('Signed NDA / Policy')}</option>
            <option value="tax_form">{tr('Tax Declaration')}</option>
            <option value="certification">{tr('Tourism / Driving Certification')}</option>
            <option value="other">{tr('Other')}</option>
          </select>
          {canUploadForOthers && staffOptions.length > 0 && (
            <select
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              className="h-10 rounded-md border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="">{tr('My Own Vault')}</option>
              {staffOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {tr('Staff File:')} {s.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Input
            type="file"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="max-w-sm bg-slate-50"
          />
          <Button type="submit" disabled={uploading} className="bg-[#004e7c] text-white font-bold rounded-xl px-6">
            {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Upload Document" />}
          </Button>
        </div>
      </form>

      {docs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <FolderClosed className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No HR documents uploaded yet." /></p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => (
            <div key={doc._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                  <TranslatedText text={doc.category.replace('_', ' ')} />
                </span>
                <h3 className="font-bold text-slate-900 truncate mt-1">{doc.title}</h3>
                <p className="text-xs text-slate-500 truncate">
                  {doc.fileName} • <TranslatedText text="Uploaded by" /> {doc.uploadedByName}
                </p>
              </div>
              <a href={`/api/employee/documents/${doc._id}`} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="outline" className="rounded-xl shrink-0">
                  <Download className="h-3.5 w-3.5 mr-1" /> <TranslatedText text="Download" />
                </Button>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
