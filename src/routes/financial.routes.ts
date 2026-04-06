import { Router } from "express";
import { Role } from "@prisma/client";
import * as financialController from "../controllers/financial.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate";
import {
  createFinancialRecordSchema,
  updateFinancialRecordSchema,
} from "../validators/financial.validator";

const router = Router();

router.use(authenticate);

router.get(
  "/dashboard/summary",
  authorize(Role.ADMIN, Role.ANALYST, Role.VIEWER),
  financialController.getDashboardSummary,
);

router.get(
  "/",
  authorize(Role.ADMIN, Role.ANALYST, Role.VIEWER),
  financialController.getRecords,
);

router.get(
  "/:id",
  authorize(Role.ADMIN, Role.ANALYST, Role.VIEWER),
  financialController.getRecordById,
);

router.post(
  "/",
  authorize(Role.ADMIN, Role.ANALYST),
  validate(createFinancialRecordSchema),
  financialController.createRecord,
);

router.patch(
  "/:id",
  authorize(Role.ADMIN, Role.ANALYST),
  validate(updateFinancialRecordSchema),
  financialController.updateRecord,
);

router.delete(
  "/:id",
  authorize(Role.ADMIN, Role.ANALYST),
  financialController.deleteRecord,
);

export default router;
