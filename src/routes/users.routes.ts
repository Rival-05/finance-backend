import { Role } from "@prisma/client";
import { Router } from "express";
import * as usersController from "../controllers/users.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate";
import { signupSchema } from "../validators/auth.validator";

const router = Router();

router.use(authenticate);
router.use(authorize(Role.ADMIN));

router.get("/", usersController.getUsers);
router.post("/", validate(signupSchema), usersController.createUser);

export default router;