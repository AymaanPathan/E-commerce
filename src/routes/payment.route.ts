import { Router } from "express";
import { pay } from "../controllers/payment.controller";

const router = Router();

router.post("/", pay);

export default router;
