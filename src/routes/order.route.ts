import { Router } from "express";
import { listOrders } from "../controllers/order.controller";

const router = Router();

router.get("/", listOrders);

export default router;
