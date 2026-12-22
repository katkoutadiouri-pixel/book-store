import "dotenv/config";
import mongoose from "mongoose";
import app from "./server.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Définis JWT_SECRET dans .env : au moins 32 caractères aléatoires");
}

try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/booksDB");
    console.log("MongoDB connecté");
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Serveur démarré sur http://localhost:${port}`));
} catch (error) {
    console.error("Erreur MongoDB :", error.message);
    process.exit(1);
}
