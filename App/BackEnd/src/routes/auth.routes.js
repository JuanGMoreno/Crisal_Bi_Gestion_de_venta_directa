import { Router } from "express";
import { authMiddleware, requireWebmaster } from "../middleware/auth.middleware.js";
import {
    loginController,
    meController,
    registerController,
    resetPasswordController,
    signoutController,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/signup", registerController);

router.post("/signin", loginController);

router.post("/signout", signoutController);

router.get("/me", authMiddleware, meController);

router.patch("/admin/password", authMiddleware, requireWebmaster, resetPasswordController);

export default router;
