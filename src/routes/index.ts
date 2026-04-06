import { Router } from "express";
import authRoutes from "./auth.routes";
import financialRoutes from "./financial.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/records", financialRoutes);

export default router;
