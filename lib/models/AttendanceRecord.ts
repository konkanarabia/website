import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendanceRecord extends Document {
  userId: string;
  employeeName: string;
  department?: string;
  dateKey: string; // YYYY-MM-DD
  checkInAt: Date;
  checkOutAt?: Date;
  workMode: 'Office' | 'Remote' | 'Field / Site';
  hoursWorked: number;
  notes?: string;
}

const AttendanceRecordSchema = new Schema<IAttendanceRecord>(
  {
    userId: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    department: { type: String },
    dateKey: { type: String, required: true, index: true },
    checkInAt: { type: Date, required: true },
    checkOutAt: { type: Date },
    workMode: { type: String, enum: ['Office', 'Remote', 'Field / Site'], default: 'Office' },
    hoursWorked: { type: Number, default: 0 },
    notes: { type: String },
  },
  { timestamps: true },
);

AttendanceRecordSchema.index({ userId: 1, dateKey: 1 }, { unique: true });

export default mongoose.models.AttendanceRecord ||
  mongoose.model<IAttendanceRecord>('AttendanceRecord', AttendanceRecordSchema);
