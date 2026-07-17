import { Schema, model, Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  price: number;
  category: string;
  taxRate: number;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    taxRate: { type: Number, default: 0.18 },
  },
  { timestamps: true }
);

export const Product = model<IProduct>("Product", productSchema);
