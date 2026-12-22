import express from "express";
import auth from "../middlewares/auth.js";
import { getCategories, addCategory } from "../controllers/category_controller.js";

const router = express.Router();
router.get("/", getCategories);
router.post("/", auth, addCategory);
export default router;
