import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  address: string;
  cart: { productId: Schema.Types.ObjectId; qty: number }[];
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    address: { type: String, required: true },
    cart: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product" },
        qty: { type: Number, default: 1 },
      },
    ],
  },
  { timestamps: true }
);

export const User = model<IUser>("User", userSchema);
