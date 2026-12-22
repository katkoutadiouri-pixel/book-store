import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function signup(req, res) {
    const { name, email, password } = req.body ?? {};
    if (typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
        return res.status(400).json({ message: "Nom, email valide et mot de passe de 8 caractères minimum (72 octets maximum) requis" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword });
    res.status(201).json({
        message: "Compte créé. Tu peux te connecter.",
        user: { id: user._id, name: user.name, email: user.email }
    });
}

export async function signin(req, res) {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string" ||
        !email.trim() || !password || Buffer.byteLength(password) > 72) {
        return res.status(400).json({ message: "Email et mot de passe requis" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Email ou mot de passe incorrect" });
    }

    const token = jwt.sign({}, process.env.JWT_SECRET, {
        subject: user._id.toString(), algorithm: "HS256", expiresIn: "1h"
    });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
}
