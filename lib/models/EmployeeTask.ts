import mongoose, { Schema, Document } from 'mongoose';

export interface IEmployeeTask extends Document {
  title: string;
  description?: string;
  assignedToUserId: string;
  assignedToName: string;
  assignedByName: string;
  department?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  dueDate?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EmployeeTaskSchema = new Schema<IEmployeeTask>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    assignedToUserId: { type: String, required: true, index: true },
    assignedToName: { type: String, required: true },
    assignedByName: { type: String, required: true },
    department: { type: String },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'review', 'done'],
      default: 'todo',
      index: true,
    },
    dueDate: { type: String },
  },
  { timestamps: true },
);

export default mongoose.models.EmployeeTask ||
  mongoose.model<IEmployeeTask>('EmployeeTask', EmployeeTaskSchema);
