import { Router } from "express";
import authRoutes from "./auth.routes";
import financialRoutes from "./financial.routes";
import usersRoutes from "./users.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/records", financialRoutes);

export default router;
