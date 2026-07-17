import { Schema, model, Document } from "mongoose";

export interface IOrderItem {
  productId: Schema.Types.ObjectId;
  qty: number;
  price: number;
}

export interface IOrder extends Document {
  userId: Schema.Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  invoiceId: Schema.Types.ObjectId;
  paymentId: Schema.Types.ObjectId;
  status: string;
  createdAt: Date;
}

// NOTE (intentional demo gap): this schema has no compound index on
// { userId: 1, createdAt: -1 } even though GET /orders filters/sorts by
// exactly those two fields. That's one of the things the optimizer
// should flag. See order.service.ts for the query that suffers from it.
const orderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product" },
        qty: Number,
        price: Number,
      },
    ],
    subtotal: Number,
    tax: Number,
    total: Number,
    invoiceId: { type: Schema.Types.ObjectId, ref: "Invoice" },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
    status: { type: String, default: "PLACED" },
  },
  { timestamps: true }
);

export const Order = model<IOrder>("Order", orderSchema);
