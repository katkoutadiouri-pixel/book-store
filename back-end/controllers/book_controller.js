import mongoose from "mongoose";
import Book from "../models/Livre.js";
import Category from "../models/Category.js";

export async function getAllBooks(req, res) {
    const books = await Book.find().populate("category");
    res.json(books);
}

export async function getBookById(req, res) {
    const book = await Book.findById(req.params.id).populate("category");
    if (!book) return res.status(404).json({ message: "Livre introuvable" });
    res.json(book);
}

export async function addBook(req, res) {
    const { title, author, price, published_date, category } = req.body ?? {};
    if (!mongoose.isObjectIdOrHexString(category) || !(await Category.exists({ _id: category }))) {
        return res.status(400).json({ message: "Choisis une catégorie existante" });
    }
    const book = await Book.create({ title, author, price, published_date, category });
    res.status(201).json(book);
}

export async function updateBook(req, res) {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre introuvable" });

    const data = req.body ?? {};
    if (data.category !== undefined) {
        if (!mongoose.isObjectIdOrHexString(data.category) || !(await Category.exists({ _id: data.category }))) {
            return res.status(400).json({ message: "Choisis une catégorie existante" });
        }
    }
    // On accepte uniquement les champs du livre.
    for (const field of ["title", "author", "price", "published_date", "category"]) {
        if (data[field] !== undefined) book[field] = data[field];
    }
    await book.save();
    res.json(book);
}

export async function deleteBook(req, res) {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre introuvable" });
    res.json({ message: "Livre bien supprimé" });
}
