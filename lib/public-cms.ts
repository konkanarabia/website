import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import ContentPost from '@/lib/models/ContentPost';
import GalleryPhotoRecord from '@/lib/models/GalleryPhotoRecord';
import CustomerFeedback from '@/lib/models/CustomerFeedback';
import type { GalleryPhoto } from '@/lib/corporate-data';

export interface PublishedContentPost {
  id: string;
  slug: string;
  postType: 'blog' | 'news' | 'press';
  category: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  imageUrl?: string;
  publishedAt?: string;
}

export async function getPublishedPostsByType(
  postType: 'blog' | 'news' | 'press',
  limit = 24,
): Promise<PublishedContentPost[]> {
  if (!isMongoConfigured()) return [];
  try {
    await dbConnect();
    const docs = await ContentPost.find({ postType, isPublished: true })
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return docs.map((d: any) => ({
      id: String(d._id),
      slug: String(d.slug),
      postType: d.postType,
      category: String(d.category || 'Editorial'),
      title: String(d.title),
      excerpt: String(d.excerpt || ''),
      contentHtml: String(d.contentHtml || ''),
      imageUrl: d.imageUrl ? String(d.imageUrl) : undefined,
      publishedAt: d.publishedAt
        ? new Date(d.publishedAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : undefined,
    }));
  } catch {
    return [];
  }
}

export async function getPublishedGalleryPhotos(): Promise<GalleryPhoto[]> {
  if (!isMongoConfigured()) return [];
  try {
    await dbConnect();
    const docs = await GalleryPhotoRecord.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(48)
      .lean();

    return docs.map((d: any) => ({
      id: String(d._id),
      src: String(d.imageUrl),
      title: String(d.title),
      category: d.category || 'Hospitality',
      location: String(d.location || ''),
      caption: String(d.caption || ''),
    }));
  } catch {
    return [];
  }
}

export async function getPublishedPortalFeedback(limit = 24) {
  if (!isMongoConfigured()) return [];
  try {
    await dbConnect();
    const docs = await CustomerFeedback.find({ status: 'published' })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return docs.map((d: any) => ({
      id: `portal-${String(d._id)}`,
      userName: String(d.customerName || 'Verified Guest'),
      comment: String(d.feedback || ''),
      rating: Math.max(1, Math.min(5, Number(d.rating || 5))),
      destinationId: 0,
      destinationName: String(d.serviceDivision || 'KonkanArabia Guest'),
      createdAt: d.createdAt
        ? new Date(d.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        : undefined,
    }));
  } catch {
    return [];
  }
}
