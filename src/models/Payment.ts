import { Schema, model, Document } from "mongoose";

export interface IPayment extends Document {
  userId: Schema.Types.ObjectId;
  orderId?: Schema.Types.ObjectId;
  amount: number;
  status: string;
  method: string;
}

const paymentSchema = new Schema<IPayment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    amount: { type: Number, required: true },
    status: { type: String, default: "SUCCESS" },
    method: { type: String, default: "CARD" },
  },
  { timestamps: true }
);

export const Payment = model<IPayment>("Payment", paymentSchema);
