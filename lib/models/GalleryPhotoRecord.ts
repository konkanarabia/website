import mongoose, { Schema, Document } from 'mongoose';

export interface IGalleryPhotoRecord extends Document {
  title: string;
  category: 'Hospitality' | 'Holidays' | 'PedneCar Fleet' | 'Food & Franchise' | 'Global Alliances';
  location: string;
  imageUrl: string;
  caption: string;
  isActive: boolean;
  createdAt: Date;
}

const GalleryPhotoSchema = new Schema<IGalleryPhotoRecord>(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Hospitality', 'Holidays', 'PedneCar Fleet', 'Food & Franchise', 'Global Alliances'],
      default: 'Hospitality',
    },
    location: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    caption: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

GalleryPhotoSchema.index({ isActive: 1, category: 1, createdAt: -1 });

export default mongoose.models.GalleryPhotoRecord ||
  mongoose.model<IGalleryPhotoRecord>('GalleryPhotoRecord', GalleryPhotoSchema);
