import mongoose, { Schema, Document } from 'mongoose';

export interface ISavedItem extends Document {
  userId: string;
  itemType: 'destination' | 'package' | 'hospitality';
  itemKey: string;
  title: string;
  subtitle?: string;
  image?: string;
  href: string;
  createdAt: Date;
}

const SavedItemSchema = new Schema<ISavedItem>(
  {
    userId: { type: String, required: true, index: true },
    itemType: {
      type: String,
      enum: ['destination', 'package', 'hospitality'],
      default: 'destination',
    },
    itemKey: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    image: { type: String },
    href: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

SavedItemSchema.index({ userId: 1, itemKey: 1 }, { unique: true });

export default mongoose.models.SavedItem ||
  mongoose.model<ISavedItem>('SavedItem', SavedItemSchema);
