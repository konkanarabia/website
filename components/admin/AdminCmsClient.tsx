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
      toast({ title: 'CMS Post Saved' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    await addGalleryPhotoAdmin(photoForm);
    setGallery((prev) => [{ _id: `new-${Date.now()}`, ...photoForm }, ...prev]);
    setPhotoForm({ ...photoForm, title: '', location: '', caption: '' });
    toast({ title: 'Gallery Photo Added' });
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await broadcastNotificationAdmin(notifForm);
    if (res.success) {
      toast({ title: 'Broadcast Dispatched', description: `Sent to ${res.count} user(s)` });
      setNotifForm({ ...notifForm, title: '', message: '' });
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          Content, Blog, Gallery, Testimonials &amp; Notifications
        </h1>
        <p className="text-sm text-gray-500">
          Publish editorial posts, manage photo gallery items, moderate customer feedback, and broadcast portal alerts.
        </p>
      </div>

      {/* Blog / News / Press CMS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSavePost} className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
          <h2 className="text-lg font-bold text-gray-900">Publish Blog / News / Press Article</h2>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={postForm.postType}
              onChange={(e) => setPostForm({ ...postForm, postType: e.target.value as any })}
              className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
            >
              <option value="blog">Blog Post</option>
              <option value="news">News &amp; Update</option>
              <option value="press">Press Release</option>
            </select>
            <Input value={postForm.category} onChange={(e) => setPostForm({ ...postForm, category: e.target.value })} placeholder="Category" required />
          </div>
          <Input value={postForm.slug} onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })} placeholder="url-slug *" required />
          <Input value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} placeholder="Headline *" required />
          <Input value={postForm.imageUrl} onChange={(e) => setPostForm({ ...postForm, imageUrl: e.target.value })} placeholder="Image URL" />
          <Textarea rows={2} value={postForm.excerpt} onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })} placeholder="Excerpt *" required />
          <Textarea rows={3} value={postForm.contentHtml} onChange={(e) => setPostForm({ ...postForm, contentHtml: e.target.value })} placeholder="Body content *" required />
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Publish Article'}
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
          Gallery Photo Management ({gallery.length})
        </h2>
        <form onSubmit={handleAddPhoto} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <Input value={photoForm.title} onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })} placeholder="Title *" required />
          <select value={photoForm.category} onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })} className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white">
            <option value="Hospitality">Hospitality</option>
            <option value="Holidays">Holidays</option>
            <option value="PedneCar Fleet">PedneCar Fleet</option>
            <option value="Food & Franchise">Food &amp; Franchise</option>
            <option value="Global Alliances">Global Alliances</option>
          </select>
          <Input value={photoForm.location} onChange={(e) => setPhotoForm({ ...photoForm, location: e.target.value })} placeholder="Location *" required />
          <Input value={photoForm.imageUrl} onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })} placeholder="Image Path / URL *" required />
          <Button type="submit">Add Photo</Button>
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
          Customer Portal Feedback Moderation ({feedbackList.length})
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
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="published">Published</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Portal Notification Broadcaster */}
      <form onSubmit={handleBroadcast} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Bell className="h-5 w-5 text-blue-600" />
          Broadcast Portal Notification
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={notifForm.targetRole}
            onChange={(e) => setNotifForm({ ...notifForm, targetRole: e.target.value as any })}
            className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
          >
            <option value="customer">All Customers</option>
            <option value="employee">All Staff / Employees</option>
            <option value="partner">All Active Partners</option>
          </select>
          <Input value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} placeholder="Notification Title *" required />
          <Input value={notifForm.href} onChange={(e) => setNotifForm({ ...notifForm, href: e.target.value })} placeholder="Target Link (optional)" />
        </div>
        <Textarea rows={2} value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} placeholder="Alert message *" required />
        <Button type="submit">Send Portal Notification</Button>
      </form>
    </div>
  );
}
