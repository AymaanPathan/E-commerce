import express, { Application, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";

import checkoutRoute from "./routes/checkout.route";
import paymentRoute from "./routes/payment.route";
import orderRoute from "./routes/order.route";
import productRoute from "./routes/product.route";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.use("/checkout", checkoutRoute);
app.use("/payment", paymentRoute);
app.use("/orders", orderRoute);
app.use("/products", productRoute);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

export default app;
