import { Schema, model, Document } from "mongoose";

export interface IInvoice extends Document {
  userId: Schema.Types.ObjectId;
  subtotal: number;
  tax: number;
  total: number;
  issuedAt: Date;
}

const invoiceSchema = new Schema<IInvoice>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subtotal: Number,
    tax: Number,
    total: Number,
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Invoice = model<IInvoice>("Invoice", invoiceSchema);
