import mongoose from 'mongoose';

const EnquirySchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  preferredContact: String,
  travelType: String,
  destination: String,
  departureDate: Date,
  returnDate: Date,
  travelers: String,
  budgetMin: Number,
  budgetMax: Number,
  message: String,
  subscribe: Boolean,
  status: { type: String, default: 'New', enum: ['New', 'Contacted', 'Booked', 'Cancelled', 'Spam'] },
  isSpam: { type: Boolean, default: false },
  spamScore: { type: Number, default: 0 },
  spamReason: String,
  spamCategory: String,
  createdAt: { type: Date, default: Date.now },
  lastFollowUp: Date,
});

// Automatically expire quarantined spam entries after 30 days (clean leads are kept forever).
EnquirySchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 30 * 24 * 60 * 60, partialFilterExpression: { isSpam: true } },
);

export default mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);
