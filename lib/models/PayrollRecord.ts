import mongoose, { Schema, Document } from 'mongoose';

export interface IPayrollRecord extends Document {
  payslipRef: string;
  userId: string;
  employeeName: string;
  employeeCode?: string;
  department?: string;
  monthLabel: string; // e.g. "2026-11"
  basicINR: number;
  allowancesINR: number;
  deductionsINR: number;
  netPayINR: number;
  status: 'generated' | 'paid';
  paidDate?: string;
  createdAt: Date;
}

const PayrollRecordSchema = new Schema<IPayrollRecord>(
  {
    payslipRef: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    employeeCode: { type: String },
    department: { type: String },
    monthLabel: { type: String, required: true },
    basicINR: { type: Number, required: true, min: 0 },
    allowancesINR: { type: Number, default: 0, min: 0 },
    deductionsINR: { type: Number, default: 0, min: 0 },
    netPayINR: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['generated', 'paid'], default: 'generated' },
    paidDate: { type: String },
  },
  { timestamps: true },
);

export default mongoose.models.PayrollRecord ||
  mongoose.model<IPayrollRecord>('PayrollRecord', PayrollRecordSchema);
