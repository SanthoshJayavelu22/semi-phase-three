import mongoose, { Document, Schema } from 'mongoose';

export interface IBankTransfer extends Document {
  paymentType: 'institute_onboarding' | 'student_remittance' | 'exam_fee' | 'revaluation_fee' | 'other';
  referenceId?: string;
  institute?: mongoose.Types.ObjectId;
  submittedBy: mongoose.Types.ObjectId;
  paymentMode: 'NEFT' | 'IMPS';
  utrNumber: string;
  paymentDate: Date;
  amount: number;
  screenshotUrl: string;
  remarks?: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  verifiedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bankTransferSchema = new Schema<IBankTransfer>(
  {
    paymentType: {
      type: String,
      enum: ['institute_onboarding', 'student_remittance', 'exam_fee', 'revaluation_fee', 'other'],
      required: true,
    },
    referenceId: { type: String },
    institute: { type: Schema.Types.ObjectId, ref: 'Institute' },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    paymentMode: { type: String, enum: ['NEFT', 'IMPS'], required: true },
    utrNumber: { type: String, required: true, trim: true },
    paymentDate: { type: Date, required: true },
    amount: { type: Number, required: true, min: 1 },
    screenshotUrl: { type: String, required: true },
    remarks: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending',
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
    rejectionReason: { type: String, trim: true },
  },
  { timestamps: true }
);

bankTransferSchema.index({ status: 1, createdAt: -1 });
bankTransferSchema.index({ submittedBy: 1, paymentType: 1 });
bankTransferSchema.index({ utrNumber: 1 });

export const BankTransfer = mongoose.model<IBankTransfer>('BankTransfer', bankTransferSchema);
