import express from "express";
import auth from "../middlewares/auth.js";

import {
    getAllBooks,
    getBookById,
    addBook,
    updateBook,
    deleteBook
} from "../controllers/book_controller.js";

const router = express.Router();

router.get("/", getAllBooks);

router.get("/:id", getBookById);

router.post("/", auth, addBook);

router.put("/:id", auth, updateBook);

router.delete("/:id", auth, deleteBook);

export default router;
