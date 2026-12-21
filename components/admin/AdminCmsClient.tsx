'use client';

import { useState } from 'react';
import { Bell, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import {
  upsertContentPostAdmin,
  deleteContentPostAdmin,
  addGalleryPhotoAdmin,
  deleteGalleryPhotoAdmin,
  updateFeedbackStatusAdmin,
  broadcastNotificationAdmin,
} from '@/app/actions/admin-hub';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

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
  const [posts, setPosts] = useState(initialPosts);
  const [gallery, setGallery] = useState(initialGallery);
  const [feedbackList, setFeedbackList] = useState(initialFeedback);
  const [saving, setSaving] = useState(false);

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

  const [photoForm, setPhotoForm] = useState({
    title: '',
    category: 'Hospitality' as any,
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

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertContentPostAdmin(postForm);
      setPosts((prev) => [postForm, ...prev.filter((p) => p.slug !== postForm.slug)]);
      setPostForm({ ...postForm, slug: '', title: '', excerpt: '', contentHtml: '' });
      toast({ title: tr('CMS Post Saved') });
    } finally {
      setSaving(false);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    await addGalleryPhotoAdmin(photoForm);
    setGallery((prev) => [{ _id: `new-${Date.now()}`, ...photoForm }, ...prev]);
    setPhotoForm({ ...photoForm, title: '', location: '', caption: '' });
    toast({ title: tr('Gallery Photo Added') });
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await broadcastNotificationAdmin(notifForm);
    if (res.success) {
      toast({ title: tr('Broadcast Dispatched'), description: `${tr('Sent to')} ${res.count}` });
      setNotifForm({ ...notifForm, title: '', message: '' });
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          <TranslatedText text="Content, Blog, Gallery, Testimonials & Notifications" />
        </h1>
        <p className="text-sm text-gray-500">
          <TranslatedText text="Publish editorial posts, manage photo gallery items, moderate customer feedback, and broadcast portal alerts." />
        </p>
      </div>

      {/* Blog / News / Press CMS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSavePost} className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
          <h2 className="text-lg font-bold text-gray-900"><TranslatedText text="Publish Blog / News / Press Article" /></h2>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={postForm.postType}
              onChange={(e) => setPostForm({ ...postForm, postType: e.target.value as any })}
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
          <Textarea rows={3} value={postForm.contentHtml} onChange={(e) => setPostForm({ ...postForm, contentHtml: e.target.value })} placeholder={tr('Body content *')} required />
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <TranslatedText text="Publish Article" />}
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {posts.map((p) => (
            <div key={p.slug} className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase text-blue-700">{p.postType} • {p.category}</span>
                <p className="font-bold text-gray-900">{p.title}</p>
                <p className="text-xs text-gray-500">/{p.slug}</p>
              </div>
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
            </div>
          ))}
        </div>
      </div>

      {/* Gallery Management */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <ImagePlus className="h-5 w-5 text-blue-600" />
          <TranslatedText text="Gallery Photo Management" /> ({gallery.length})
        </h2>
        <form onSubmit={handleAddPhoto} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <Input value={photoForm.title} onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })} placeholder={tr('Title *')} required />
          <select value={photoForm.category} onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })} className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white">
            <option value="Hospitality">{tr('Hospitality')}</option>
            <option value="Holidays">{tr('Holidays')}</option>
            <option value="PedneCar Fleet">{tr('PedneCar Fleet')}</option>
            <option value="Food & Franchise">{tr('Food & Franchise')}</option>
            <option value="Global Alliances">{tr('Global Alliances')}</option>
          </select>
          <Input value={photoForm.location} onChange={(e) => setPhotoForm({ ...photoForm, location: e.target.value })} placeholder={tr('Location *')} required />
          <Input value={photoForm.imageUrl} onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })} placeholder={tr('Image Path / URL *')} required />
          <Button type="submit"><TranslatedText text="Add Photo" /></Button>
        </form>
        {gallery.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {gallery.map((g) => (
              <div key={g._id} className="rounded-xl border border-gray-200 p-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-gray-900">{g.title}</p>
                  <p className="text-gray-500">{g.category} • {g.location}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600"
                  onClick={async () => {
                    await deleteGalleryPhotoAdmin(g._id);
                    setGallery((prev) => prev.filter((x) => x._id !== g._id));
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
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
          {feedbackList.map((f) => (
            <div key={f._id} className="rounded-xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-bold text-gray-900">{f.customerName} ({f.serviceDivision}) — {f.rating}/5 ★</p>
                <p className="text-gray-600">{f.feedback}</p>
              </div>
              <select
                value={f.status}
                onChange={async (e) => {
                  const st = e.target.value as any;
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
          ))}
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
            onChange={(e) => setNotifForm({ ...notifForm, targetRole: e.target.value as any })}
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
