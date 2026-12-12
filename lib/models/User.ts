import mongoose, { Schema, Document } from 'mongoose';

export type UserRole =
  | 'customer'
  | 'employee'
  | 'manager'
  | 'hr'
  | 'partner'
  | 'admin';

export type AccountStatus = 'active' | 'pending' | 'suspended';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
  city?: string;
  country?: string;
  role: UserRole;
  status: AccountStatus;
  department?: string;
  designation?: string;
  employeeCode?: string;
  preferredCurrency?: string;
  emailVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    city: { type: String, trim: true },
    country: { type: String, trim: true },
    role: {
      type: String,
      enum: ['customer', 'employee', 'manager', 'hr', 'partner', 'admin'],
      default: 'customer',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'pending', 'suspended'],
      default: 'active',
      index: true,
    },
    department: { type: String, trim: true },
    designation: { type: String, trim: true },
    employeeCode: { type: String, trim: true },
    preferredCurrency: { type: String, default: 'INR' },
    emailVerified: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.models.User ||
  mongoose.model<IUser>('User', UserSchema);
