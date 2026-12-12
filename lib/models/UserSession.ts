import mongoose, { Schema, Document } from 'mongoose';

export interface IUserSession extends Document {
  sidHash: string;
  userId: string;
  role: string;
  expiresAt: Date;
  createdAt: Date;
}

const UserSessionSchema = new Schema<IUserSession>(
  {
    sidHash: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    role: { type: String, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.models.UserSession ||
  mongoose.model<IUserSession>('UserSession', UserSessionSchema);
