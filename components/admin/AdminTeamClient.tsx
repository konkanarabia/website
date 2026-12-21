'use client';

import { useState } from 'react';
import { ImagePlus, Loader2, Plus, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { upsertTeamMember, deleteTeamMember, importDefaultTeamMembersAdmin } from '@/app/actions/team';
import { VERIFIED_AND_PLACEHOLDER_TEAM } from '@/lib/careers-defaults';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface TeamRecord {
  slug: string;
  name: string;
  designation: string;
  department: string;
  category: 'founder' | 'board' | 'leadership' | 'department-head' | 'team';
  bio: string;
  qualifications?: string;
  location: string;
  photoUrl: string;
  email?: string;
  linkedinUrl?: string;
  isPlaceholder: boolean;
  showInPublicDirectory: boolean;
  sortOrder: number;
  isActive: boolean;
}

export default function AdminTeamClient({
  initialMembers,
}: {
  initialMembers: TeamRecord[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [members, setMembers] = useState<TeamRecord[]>(initialMembers);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const dbSlugs = new Set(members.map((m) => m.slug));
  const defaultOnlyMembers: TeamRecord[] = VERIFIED_AND_PLACEHOLDER_TEAM.filter(
    (d) => !dbSlugs.has(d.slug),
  ).map((d) => ({
    slug: d.slug,
    name: d.name,
    designation: d.designation,
    department: d.department,
    category: d.category,
    bio: d.bio,
    qualifications: d.qualifications || '',
    location: d.location,
    photoUrl: d.photoUrl,
    email: d.email || '',
    linkedinUrl: d.linkedinUrl || '',
    isPlaceholder: d.isPlaceholder,
    showInPublicDirectory: d.showInPublicDirectory,
    sortOrder: d.sortOrder,
    isActive: true,
  }));
  const allRows: Array<TeamRecord & { isDefaultOnly?: boolean }> = [
    ...members,
    ...defaultOnlyMembers.map((d) => ({ ...d, isDefaultOnly: true })),
  ].sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));

  const handleImportDefaults = async () => {
    setImporting(true);
    try {
      const res = await importDefaultTeamMembersAdmin();
      if (res.success) {
        setMembers((prev) => {
          const existing = new Set(prev.map((m) => m.slug));
          const additions = defaultOnlyMembers.filter((d) => !existing.has(d.slug));
          return [...prev, ...additions].sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
        });
        toast({
          title: tr('Default team imported'),
          description: `${res.imported} profile(s) saved to MongoDB.`,
        });
      }
    } finally {
      setImporting(false);
    }
  };

  const [formState, setFormState] = useState<TeamRecord>({
    slug: '',
    name: '',
    designation: '',
    department: 'Executive Leadership',
    category: 'leadership',
    bio: '',
    qualifications: '',
    location: 'Navi Mumbai HQ',
    photoUrl: '/logo/KonkanArabia-New-Logo.webp',
    email: '',
    linkedinUrl: '',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 50,
    isActive: true,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertTeamMember(formState);
      if (!res.success) {
        throw new Error(res.error || 'Could not save team member');
      }
      setMembers((prev) => {
        const clean = prev.filter((m) => m.slug !== formState.slug.trim().toLowerCase());
        return [{ ...formState, slug: formState.slug.trim().toLowerCase() }, ...clean];
      });
      toast({ title: tr('Team profile saved'), description: formState.name });
      setFormState((prev) => ({
        ...prev,
        slug: '',
        name: '',
        designation: '',
        bio: '',
        qualifications: '',
        email: '',
        linkedinUrl: '',
      }));
    } catch (err: any) {
      toast({
        title: tr('Save Failed'),
        description: err?.message || tr('Error saving team member'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string) => {
    const res = await deleteTeamMember(slug);
    if (res.success) {
      setMembers((prev) => prev.filter((m) => m.slug !== slug));
      toast({ title: tr('Team profile removed'), description: slug });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900"><TranslatedText text="Team, Leadership & Board" /></h1>
          <p className="text-sm text-gray-500">
            <TranslatedText text="Manage verified Founder, Board of Directors, Department Head, and Team directory profiles." />
          </p>
        </div>
        {defaultOnlyMembers.length > 0 && (
          <Button type="button" variant="outline" disabled={importing} onClick={handleImportDefaults}>
            {importing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Users className="h-4 w-4 mr-2" />}
            <TranslatedText text="Import Defaults into DB" /> ({defaultOnlyMembers.length})
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-blue-600" />
            <TranslatedText text="Add / Update Member Profile" />
          </h2>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Slug *" /></label>
            <Input
              value={formState.slug}
              onChange={(e) => setFormState({ ...formState, slug: e.target.value })}
              placeholder="firstname-lastname"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Full Name *" /></label>
            <Input
              value={formState.name}
              onChange={(e) => setFormState({ ...formState, name: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Designation *" /></label>
              <Input
                value={formState.designation}
                onChange={(e) => setFormState({ ...formState, designation: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Category *" /></label>
              <select
                value={formState.category}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    category: e.target.value as TeamRecord['category'],
                  })
                }
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
              >
                <option value="founder">{tr('Founder')}</option>
                <option value="board">{tr('Board of Directors')}</option>
                <option value="leadership">{tr('Leadership')}</option>
                <option value="department-head">{tr('Department Head')}</option>
                <option value="team">{tr('Team Member')}</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Department *" /></label>
              <Input
                value={formState.department}
                onChange={(e) => setFormState({ ...formState, department: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Office Location" /></label>
              <Input
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase text-gray-500">
              <TranslatedText text="Portrait Photo (URL or Upload PNG / JPG / WebP)" />
            </label>
            <div className="flex items-center gap-2">
              <Input
                value={formState.photoUrl}
                onChange={(e) => setFormState({ ...formState, photoUrl: e.target.value })}
                placeholder="/team/member.webp"
              />
              <label className="inline-flex items-center gap-1.5 shrink-0 px-3 py-2 rounded-md border border-gray-300 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-700 cursor-pointer">
                {uploadingPhoto ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                <span><TranslatedText text={uploadingPhoto ? 'Uploading...' : 'Upload'} /></span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  disabled={uploadingPhoto}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingPhoto(true);
                    try {
                      const fd = new FormData();
                      fd.append('photo', file);
                      fd.append('slug', formState.slug || formState.name || 'member');
                      const res = await fetch('/api/admin/team/photo', {
                        method: 'POST',
                        body: fd,
                      });
                      const json = await res.json();
                      if (!res.ok || !json.success) {
                        throw new Error(json.error || 'Upload failed');
                      }
                      setFormState((prev) => ({ ...prev, photoUrl: json.url }));
                      toast({ title: tr('Portrait uploaded'), description: json.url });
                    } catch (err: any) {
                      toast({
                        title: tr('Upload Failed'),
                        description: err?.message || tr('Could not upload portrait'),
                        variant: 'destructive',
                      });
                    } finally {
                      setUploadingPhoto(false);
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Work Email" /></label>
              <Input
                type="email"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="LinkedIn URL" /></label>
              <Input
                value={formState.linkedinUrl}
                onChange={(e) => setFormState({ ...formState, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/..."
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Biography *" /></label>
            <Textarea
              rows={3}
              value={formState.bio}
              onChange={(e) => setFormState({ ...formState, bio: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-gray-700">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.showInPublicDirectory}
                onChange={(e) =>
                  setFormState({ ...formState, showInPublicDirectory: e.target.checked })
                }
              />
              <span><TranslatedText text="Show on /team Directory" /></span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.isPlaceholder}
                onChange={(e) =>
                  setFormState({ ...formState, isPlaceholder: e.target.checked })
                }
              />
              <span><TranslatedText text="Mark as Draft Profile" /></span>
            </label>
          </div>
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                <TranslatedText text="Saving..." />
              </>
            ) : (
              <TranslatedText text="Save Team Member" />
            )}
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {allRows.map((m) => (
            <div
              key={m.slug}
              className="bg-white rounded-2xl border border-gray-200 p-5 flex items-start justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold uppercase text-blue-700">
                    <TranslatedText text={m.category} /> • {m.department}
                  </p>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      m.isDefaultOnly
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    <TranslatedText text={m.isDefaultOnly ? 'Default (Live)' : 'Saved in DB'} />
                  </span>
                </div>
                <h3 className="font-bold text-gray-900">{m.name}</h3>
                <p className="text-sm text-gray-600">{m.designation} • {m.location}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const { isDefaultOnly: _unused, ...record } = m;
                    void _unused;
                    setFormState({ ...record, qualifications: record.qualifications || '', email: record.email || '', linkedinUrl: record.linkedinUrl || '' });
                  }}
                >
                  <TranslatedText text="Edit" />
                </Button>
                {!m.isDefaultOnly && (
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(m.slug)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
