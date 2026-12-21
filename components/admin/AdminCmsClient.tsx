'use client';

import { useState } from 'react';
import { Bell, Database, ImagePlus, Loader2, Pencil, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import {
  upsertContentPostAdmin,
  deleteContentPostAdmin,
  addGalleryPhotoAdmin,
  updateGalleryPhotoAdmin,
  deleteGalleryPhotoAdmin,
  importDefaultCmsAdmin,
  updateFeedbackStatusAdmin,
  broadcastNotificationAdmin,
} from '@/app/actions/admin-hub';
import { DEFAULT_CONTENT_POSTS, DEFAULT_GALLERY_PHOTO_RECORDS } from '@/lib/blog-defaults';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

type GalleryCategory =
  | 'Hospitality'
  | 'Holidays'
  | 'PedneCar Fleet'
  | 'Food & Franchise'
  | 'Global Alliances';

type PostRecord = {
  slug: string;
  postType: 'blog' | 'news' | 'press';
  category: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  imageUrl?: string;
  isPublished: boolean;
  isDefaultOnly?: boolean;
};

type GalleryRecord = {
  _id?: string;
  title: string;
  category: GalleryCategory;
  location: string;
  imageUrl: string;
  caption: string;
  isActive?: boolean;
  isDefaultOnly?: boolean;
};

export default function AdminCmsClient({
  initialPosts,
  initialGallery,
  initialFeedback,
}: {
  initialPosts: any[];
  initialGallery: any[];
  initialFeedback: any[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [posts, setPosts] = useState<PostRecord[]>(initialPosts);
  const [gallery, setGallery] = useState<GalleryRecord[]>(initialGallery);
  const [feedbackList, setFeedbackList] = useState(initialFeedback);
  const [saving, setSaving] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [importing, setImporting] = useState(false);
  const [editingPostSlug, setEditingPostSlug] = useState<string | null>(null);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);

  const [postForm, setPostForm] = useState({
    slug: '',
    postType: 'blog' as 'blog' | 'news' | 'press',
    category: 'Travel Guide',
    title: '',
    excerpt: '',
    contentHtml: '',
    imageUrl: '/hero/hero-dubai.webp',
    isPublished: true,
  });

  const [photoForm, setPhotoForm] = useState<{
    title: string;
    category: GalleryCategory;
    location: string;
    imageUrl: string;
    caption: string;
  }>({
    title: '',
    category: 'Hospitality',
    location: '',
    imageUrl: '/hero/hero-konkan-resort.webp',
    caption: '',
  });

  const [notifForm, setNotifForm] = useState({
    targetRole: 'customer' as 'customer' | 'employee' | 'partner',
    title: '',
    message: '',
    href: '',
  });

  const dbPostSlugs = new Set(posts.map((p) => p.slug));
  const defaultOnlyPosts: PostRecord[] = DEFAULT_CONTENT_POSTS.filter(
    (d) => !dbPostSlugs.has(d.slug),
  ).map((d) => ({
    slug: d.slug,
    postType: d.postType,
    category: d.category,
    title: d.title,
    excerpt: d.excerpt,
    contentHtml: d.contentHtml,
    imageUrl: d.imageUrl,
    isPublished: d.isPublished,
    isDefaultOnly: true,
  }));
  const allPosts: PostRecord[] = [...posts, ...defaultOnlyPosts];

  const dbPhotoUrls = new Set(gallery.map((g) => g.imageUrl));
  const defaultOnlyPhotos: GalleryRecord[] = DEFAULT_GALLERY_PHOTO_RECORDS.filter(
    (d) => !dbPhotoUrls.has(d.imageUrl),
  ).map((d) => ({
    title: d.title,
    category: d.category,
    location: d.location,
    imageUrl: d.imageUrl,
    caption: d.caption,
    isActive: d.isActive,
    isDefaultOnly: true,
  }));
  const allGallery: GalleryRecord[] = [...gallery, ...defaultOnlyPhotos];

  const resetPostForm = () => {
    setEditingPostSlug(null);
    setPostForm({
      slug: '',
      postType: 'blog',
      category: 'Travel Guide',
      title: '',
      excerpt: '',
      contentHtml: '',
      imageUrl: '/hero/hero-dubai.webp',
      isPublished: true,
    });
  };

  const resetPhotoForm = () => {
    setEditingPhotoId(null);
    setPhotoForm({
      title: '',
      category: 'Hospitality',
      location: '',
      imageUrl: '/hero/hero-konkan-resort.webp',
      caption: '',
    });
  };

  const handleImportDefaults = async () => {
    setImporting(true);
    try {
      const res = await importDefaultCmsAdmin();
      if (res.success) {
        setPosts((prev) => {
          const existing = new Set(prev.map((p) => p.slug));
          return [
            ...prev,
            ...defaultOnlyPosts
              .filter((d) => !existing.has(d.slug))
              .map(({ isDefaultOnly: _u, ...rest }) => {
                void _u;
                return rest;
              }),
          ];
        });
        toast({
          title: tr('Defaults imported'),
          description: `${res.postsImported} post(s) and ${res.photosImported} photo(s) imported. Refresh to manage photo IDs.`,
        });
        if (res.photosImported > 0) {
          window.location.reload();
        }
      }
    } finally {
      setImporting(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanSlug = postForm.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const saved = { ...postForm, slug: cleanSlug };
      await upsertContentPostAdmin(saved);
      setPosts((prev) => [saved, ...prev.filter((p) => p.slug !== cleanSlug)]);
      resetPostForm();
      toast({ title: tr('CMS Post Saved') });
    } finally {
      setSaving(false);
    }
  };

  const handleEditPost = (post: PostRecord) => {
    setEditingPostSlug(post.slug);
    setPostForm({
      slug: post.slug,
      postType: post.postType,
      category: post.category,
      title: post.title,
      excerpt: post.excerpt,
      contentHtml: post.contentHtml,
      imageUrl: post.imageUrl || '',
      isPublished: Boolean(post.isPublished),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPhoto(true);
    try {
      if (editingPhotoId) {
        const res = await updateGalleryPhotoAdmin(editingPhotoId, photoForm);
        if (res.success && res.item) {
          setGallery((prev) => prev.map((g) => (g._id === editingPhotoId ? res.item : g)));
          toast({ title: tr('Gallery Photo Updated') });
        }
      } else {
        const res = await addGalleryPhotoAdmin(photoForm);
        const created = res.item || { _id: `new-${Date.now()}`, ...photoForm, isActive: true };
        setGallery((prev) => [
          created,
          ...prev.filter((g) => g.imageUrl !== photoForm.imageUrl),
        ]);
        toast({ title: tr('Gallery Photo Added') });
      }
      resetPhotoForm();
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleEditPhoto = (photo: GalleryRecord) => {
    setEditingPhotoId(photo._id || null);
    setPhotoForm({
      title: photo.title,
      category: photo.category,
      location: photo.location,
      imageUrl: photo.imageUrl,
      caption: photo.caption,
    });
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await broadcastNotificationAdmin(notifForm);
    if (res.success) {
      toast({ title: tr('Broadcast Dispatched'), description: `${tr('Sent to')} ${res.count}` });
      setNotifForm({ ...notifForm, title: '', message: '' });
    }
  };

  const missingDefaultsCount = defaultOnlyPosts.length + defaultOnlyPhotos.length;

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            <TranslatedText text="Content, Blog, Gallery, Testimonials & Notifications" />
          </h1>
          <p className="text-sm text-gray-500">
            <TranslatedText text="Publish editorial posts, manage photo gallery items, moderate customer feedback, and broadcast portal alerts." />
          </p>
        </div>
        {missingDefaultsCount > 0 && (
          <Button type="button" variant="outline" disabled={importing} onClick={handleImportDefaults}>
            {importing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Database className="h-4 w-4 mr-2" />}
            <TranslatedText text="Import Defaults into DB" /> ({missingDefaultsCount})
          </Button>
        )}
      </div>

      {/* Blog / News / Press CMS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSavePost} className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 space-y-3 h-fit">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-gray-900">
              <TranslatedText text={editingPostSlug ? 'Edit Article' : 'Publish Blog / News / Press Article'} />
            </h2>
            {editingPostSlug && (
              <Button type="button" size="sm" variant="ghost" onClick={resetPostForm}>
                <TranslatedText text="Cancel" />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={postForm.postType}
              onChange={(e) => setPostForm({ ...postForm, postType: e.target.value as 'blog' | 'news' | 'press' })}
              className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
            >
              <option value="blog">{tr('Blog Post')}</option>
              <option value="news">{tr('News & Update')}</option>
              <option value="press">{tr('Press Release')}</option>
            </select>
            <Input value={postForm.category} onChange={(e) => setPostForm({ ...postForm, category: e.target.value })} placeholder={tr('Category')} required />
          </div>
          <Input value={postForm.slug} onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })} placeholder="url-slug *" required />
          <Input value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} placeholder={tr('Headline *')} required />
          <Input value={postForm.imageUrl} onChange={(e) => setPostForm({ ...postForm, imageUrl: e.target.value })} placeholder={tr('Image URL')} />
          <Textarea rows={2} value={postForm.excerpt} onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })} placeholder={tr('Excerpt *')} required />
          <Textarea rows={4} value={postForm.contentHtml} onChange={(e) => setPostForm({ ...postForm, contentHtml: e.target.value })} placeholder={tr('Body content *')} required />
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={postForm.isPublished}
              onChange={(e) => setPostForm({ ...postForm, isPublished: e.target.checked })}
            />
            <span><TranslatedText text="Published on site" /></span>
          </label>
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <TranslatedText text={editingPostSlug ? 'Save Changes' : 'Publish Article'} />
            )}
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {allPosts.map((p) => (
            <div key={p.slug} className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase text-blue-700">{p.postType} • {p.category}</span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      p.isDefaultOnly
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    <TranslatedText text={p.isDefaultOnly ? 'Default (Live)' : 'Saved in DB'} />
                  </span>
                </div>
                <p className="font-bold text-gray-900 truncate">{p.title}</p>
                <p className="text-xs text-gray-500">/{p.slug}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => handleEditPost(p)} title={tr('Edit')}>
                  <Pencil className="h-4 w-4" />
                </Button>
                {!p.isDefaultOnly && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={async () => {
                      await deleteContentPostAdmin(p.slug);
                      setPosts((prev) => prev.filter((x) => x.slug !== p.slug));
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Gallery Management */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-blue-600" />
            <TranslatedText text="Gallery Photo Management" /> ({allGallery.length})
          </h2>
          {editingPhotoId && (
            <Button type="button" size="sm" variant="ghost" onClick={resetPhotoForm}>
              <TranslatedText text="Cancel Edit" />
            </Button>
          )}
        </div>
        <form onSubmit={handleSavePhoto} className="grid grid-cols-1 md:grid-cols-6 gap-3">
          <Input value={photoForm.title} onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })} placeholder={tr('Title *')} required />
          <select value={photoForm.category} onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value as GalleryCategory })} className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white">
            <option value="Hospitality">{tr('Hospitality')}</option>
            <option value="Holidays">{tr('Holidays')}</option>
            <option value="PedneCar Fleet">{tr('PedneCar Fleet')}</option>
            <option value="Food & Franchise">{tr('Food & Franchise')}</option>
            <option value="Global Alliances">{tr('Global Alliances')}</option>
          </select>
          <Input value={photoForm.location} onChange={(e) => setPhotoForm({ ...photoForm, location: e.target.value })} placeholder={tr('Location *')} required />
          <Input value={photoForm.imageUrl} onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })} placeholder={tr('Image Path / URL *')} required />
          <Input value={photoForm.caption} onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })} placeholder={tr('Caption *')} required />
          <Button type="submit" disabled={savingPhoto}>
            {savingPhoto ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <TranslatedText text={editingPhotoId ? 'Save Photo' : 'Add Photo'} />
            )}
          </Button>
        </form>
        {allGallery.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {allGallery.map((g) => (
              <div key={g._id || g.imageUrl} className="rounded-xl border border-gray-200 p-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                        g.isDefaultOnly
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <TranslatedText text={g.isDefaultOnly ? 'Default' : 'DB'} />
                    </span>
                  </div>
                  <p className="font-bold text-gray-900 truncate">{g.title}</p>
                  <p className="text-gray-500 truncate">{g.category} • {g.location}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="sm" variant="ghost" onClick={() => handleEditPhoto(g)} title={tr('Edit')}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  {!g.isDefaultOnly && g._id && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600"
                      onClick={async () => {
                        await deleteGalleryPhotoAdmin(g._id!);
                        setGallery((prev) => prev.filter((x) => x._id !== g._id));
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Feedback / Testimonials Moderation */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900">
          <TranslatedText text="Customer Portal Feedback Moderation" /> ({feedbackList.length})
        </h2>
        <div className="space-y-3">
          {feedbackList.length === 0 ? (
            <p className="text-sm text-gray-500"><TranslatedText text="No customer portal feedback submitted yet." /></p>
          ) : (
            feedbackList.map((f) => (
              <div key={f._id} className="rounded-xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-gray-900">{f.customerName} ({f.serviceDivision}) — {f.rating}/5 ★</p>
                  <p className="text-gray-600">{f.feedback}</p>
                </div>
                <select
                  value={f.status}
                  onChange={async (e) => {
                    const st = e.target.value as 'pending' | 'reviewed' | 'published';
                    await updateFeedbackStatusAdmin(f._id, st);
                    setFeedbackList((prev) => prev.map((x) => (x._id === f._id ? { ...x, status: st } : x)));
                  }}
                  className="h-9 rounded-lg border border-gray-300 px-2 text-xs font-bold bg-white"
                >
                  <option value="pending">{tr('Pending')}</option>
                  <option value="reviewed">{tr('Reviewed')}</option>
                  <option value="published">{tr('Published')}</option>
                </select>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Portal Notification Broadcaster */}
      <form onSubmit={handleBroadcast} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Bell className="h-5 w-5 text-blue-600" />
          <TranslatedText text="Broadcast Portal Notification" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={notifForm.targetRole}
            onChange={(e) => setNotifForm({ ...notifForm, targetRole: e.target.value as 'customer' | 'employee' | 'partner' })}
            className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
          >
            <option value="customer">{tr('All Customers')}</option>
            <option value="employee">{tr('All Staff / Employees')}</option>
            <option value="partner">{tr('All Active Partners')}</option>
          </select>
          <Input value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} placeholder={tr('Notification Title *')} required />
          <Input value={notifForm.href} onChange={(e) => setNotifForm({ ...notifForm, href: e.target.value })} placeholder={tr('Target Link (optional)')} />
        </div>
        <Textarea rows={2} value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} placeholder={tr('Alert message *')} required />
        <Button type="submit"><TranslatedText text="Send Portal Notification" /></Button>
      </form>
    </div>
  );
}
