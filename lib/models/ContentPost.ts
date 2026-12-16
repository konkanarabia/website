import mongoose, { Schema, Document } from 'mongoose';

export interface IContentPost extends Document {
  slug: string;
  postType: 'blog' | 'news' | 'press';
  category: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  imageUrl?: string;
  isPublished: boolean;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ContentPostSchema = new Schema<IContentPost>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    postType: { type: String, enum: ['blog', 'news', 'press'], default: 'blog', index: true },
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true },
    contentHtml: { type: String, required: true },
    imageUrl: { type: String },
    isPublished: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export default mongoose.models.ContentPost ||
  mongoose.model<IContentPost>('ContentPost', ContentPostSchema);
