import Category from "../models/Category.js";

export async function getCategories(req, res) {
    res.json(await Category.find());
}

export async function addCategory(req, res) {
    const { name } = req.body ?? {};
    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Nom de catégorie requis" });
    }
    const category = await Category.create({ name });
    res.status(201).json(category);
}
