import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Connexion requise : token manquant" });
    }
    try {
        const token = header.slice(7);
        req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch (error) {
        return res.status(401).json({ message: "Token invalide ou expiré" });
    }
    next();
}
