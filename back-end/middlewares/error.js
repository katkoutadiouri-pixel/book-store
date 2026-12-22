export default function errorHandler(error, req, res, next) {
    if (error.code === 11000) {
        return res.status(409).json({ message: "Cet email ou ce nom de catégorie existe déjà" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ message: error.message });
    }
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "JSON invalide" });
    }
    if (error.status === 413) {
        return res.status(413).json({ message: "Requête trop volumineuse" });
    }
    console.error(error.message);
    res.status(500).json({ message: "Erreur du serveur" });
}
