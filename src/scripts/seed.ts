import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { User } from "../models/User";
import { Product } from "../models/Product";
import { Inventory } from "../models/Inventory";
import { Order } from "../models/Order";
import { Invoice } from "../models/Invoice";
import { Payment } from "../models/Payment";

const PRODUCT_NAMES = [
  { name: "Wireless Mouse", price: 799, category: "electronics" },
  { name: "Mechanical Keyboard", price: 3499, category: "electronics" },
  { name: "USB-C Hub", price: 1299, category: "electronics" },
  { name: "Laptop Stand", price: 1899, category: "accessories" },
  { name: "Noise Cancelling Headphones", price: 5999, category: "electronics" },
  { name: "Webcam 1080p", price: 2199, category: "electronics" },
  { name: "Desk Mat", price: 899, category: "accessories" },
  { name: "Notebook - A5", price: 199, category: "stationery" },
];

const seed = async () => {
  await connectDB();

  console.log("[seed] clearing existing data...");
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Inventory.deleteMany({}),
    Order.deleteMany({}),
    Invoice.deleteMany({}),
    Payment.deleteMany({}),
  ]);

  console.log("[seed] creating products...");
  const products = await Product.insertMany(
    PRODUCT_NAMES.map((p) => ({ ...p, taxRate: 0.18 }))
  );

  console.log("[seed] creating inventory...");
  await Inventory.insertMany(
    products.map((p) => ({ productId: p._id, stock: 50 + Math.floor(Math.random() * 100) }))
  );

  console.log("[seed] creating users...");
  const users = await User.insertMany([
    {
      name: "Aymaan Khan",
      email: "aymaan@example.com",
      address: "Vadodara, Gujarat, IN",
      cart: [
        { productId: products[0]._id, qty: 2 },
        { productId: products[1]._id, qty: 1 },
      ],
    },
    {
      name: "Priya Sharma",
      email: "priya@example.com",
      address: "Pune, Maharashtra, IN",
      cart: [
        { productId: products[2]._id, qty: 1 },
        { productId: products[4]._id, qty: 1 },
      ],
    },
  ]);

  console.log("\n[seed] done. Use these ids to test:\n");
  console.log(
    JSON.stringify(
      {
        users: users.map((u) => ({ id: u._id, name: u.name })),
        products: products.map((p) => ({ id: p._id, name: p.name, price: p.price })),
      },
      null,
      2
    )
  );

  console.log("\nExample POST /checkout body:\n");
  console.log(
    JSON.stringify(
      {
        userId: String(users[0]._id),
        cart: [
          { productId: String(products[0]._id), qty: 2 },
          { productId: String(products[1]._id), qty: 1 },
        ],
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("[seed] failed", err);
  process.exit(1);
});
