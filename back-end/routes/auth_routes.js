import express from "express";
import { rateLimit } from "express-rate-limit";
import { signup, signin } from "../controllers/auth_controller.js";

const router = express.Router();
router.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    message: { message: "Trop de tentatives. Réessaie dans 15 minutes." }
}));
router.post("/signup", signup);
router.post("/signin", signin);
export default router;
