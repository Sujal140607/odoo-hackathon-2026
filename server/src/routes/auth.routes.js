import { Router } from "express";
import { register, login, logout, getMe } from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import registerSchema from "../validators/registerValidation.js";
import loginSchema from "../validators/loginValidation.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);

export default router;
