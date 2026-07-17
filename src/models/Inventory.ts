import { Schema, model, Document } from "mongoose";

export interface IInventory extends Document {
  productId: Schema.Types.ObjectId;
  stock: number;
}

const inventorySchema = new Schema<IInventory>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    stock: { type: Number, required: true, default: 100 },
  },
  { timestamps: true }
);

export const Inventory = model<IInventory>("Inventory", inventorySchema);
