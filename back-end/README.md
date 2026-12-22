# API Livres — guide débutant

Ce projet complète ton code Express/Mongoose. Il conserve `models/Livre.js`, le modèle `Book`, la base `booksDB` et les routes `/api/books`.

## 1. Installation

Extrais le ZIP, ouvre le dossier `books-api` dans VS Code et ouvre un terminal. MongoDB Community Server doit être installé et démarré : Compass seul ne démarre pas le serveur MongoDB.

```bash
npm install
```

Copie `.env.example` vers `.env` (sous PowerShell : `Copy-Item .env.example .env`). Génère une clé avec :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Colle le résultat après `JWT_SECRET=` dans `.env`. Garde cette clé privée et ne publie pas `.env` sur GitHub.

```bash
npm run dev
```

Le serveur répond à http://localhost:3000. `nodemon` le redémarre quand tu modifies un fichier. `npm start` lance le serveur sans nodemon.

## 2. Tester avec Postman

Pour chaque requête POST ou PUT, choisis **Body → raw → JSON**. Les exemples utilisent le port 3000.

### A. Inscription — sign up

`POST http://localhost:3000/api/auth/signup`

```json
{
  "name": "Zouheir",
  "email": "zouheir@example.com",
  "password": "MonMotDePasse123!"
}
```

Résultat : statut 201, compte créé. Le mot de passe est haché avant son enregistrement. L'API ne renvoie jamais le hash. Un email déjà utilisé donne 409.

### B. Connexion — sign in

`POST http://localhost:3000/api/auth/signin`

```json
{
  "email": "zouheir@example.com",
  "password": "MonMotDePasse123!"
}
```

Copie la valeur de `token` dans la réponse, sans les guillemets.

Pour chaque requête protégée ci-dessous : **Authorization → Bearer Token**, puis colle le token dans le champ Token. Postman ajoute l'en-tête `Authorization: Bearer TON_TOKEN`.

Le JWT expire après une heure : reconnecte-toi pour obtenir un nouveau token. Sans token ou avec un token invalide/expiré, le serveur renvoie 401.

### C. Ajouter une catégorie

`POST http://localhost:3000/api/categories` — token requis.

```json
{
  "name": "Informatique"
}
```

Copie le `_id` renvoyé. Une catégorie peut être utilisée par plusieurs livres.

### D. Ajouter un livre

`POST http://localhost:3000/api/books` — token requis.

Remplace `ID_CATEGORIE` par le vrai `_id` obtenu à l'étape C.

```json
{
  "title": "Apprendre JavaScript",
  "author": "Zouheir Fakir",
  "price": 120,
  "published_date": "2026-11-17",
  "category": "ID_CATEGORIE"
}
```

Chaque nouveau livre doit avoir une catégorie existante. Une catégorie inexistante renvoie 400. Copie le `_id` du livre renvoyé.

### E. Lire les livres et les catégories

Aucun token requis :

- `GET http://localhost:3000/api/books`
- `GET http://localhost:3000/api/books/ID_LIVRE`
- `GET http://localhost:3000/api/categories`

Remplace `ID_LIVRE` par le vrai `_id` du livre. Dans la réponse des livres, `category` contient l'objet catégorie, dont son nom.

### F. Modifier un livre

`PUT http://localhost:3000/api/books/ID_LIVRE` — token requis.

```json
{
  "title": "Apprendre JavaScript facilement",
  "price": 150
}
```

Cette route conserve le comportement de ton projet : seuls les champs envoyés changent. Pour changer la catégorie, envoie aussi `"category": "AUTRE_ID_CATEGORIE"`.

### G. Supprimer un livre

`DELETE http://localhost:3000/api/books/ID_LIVRE` — token requis, aucun body nécessaire.

Résultat : `{"message":"Livre bien supprimé"}`. Un livre absent renvoie 404 ; un identifiant mal formé renvoie 400.

## 3. Comprendre les fichiers

| Fichier | Rôle |
| --- | --- |
| `app.js` | Charge `.env`, connecte MongoDB et démarre le serveur. |
| `server.js` | Assemble les routes Express et la gestion des erreurs. |
| `models/Livre.js` | Définit les champs d'un livre et sa référence à une catégorie. |
| `models/Category.js` | Définit une catégorie avec un nom unique. |
| `models/User.js` | Définit un utilisateur et masque son mot de passe par défaut. |
| `controllers/book_controller.js` | Lit, ajoute, modifie et supprime les livres. |
| `controllers/category_controller.js` | Liste et crée les catégories. |
| `controllers/auth_controller.js` | Crée les comptes, vérifie les mots de passe et génère les JWT. |
| `middlewares/auth.js` | Vérifie le JWT avant de laisser continuer une requête. |
| `middlewares/error.js` | Renvoie les erreurs en JSON. |
| `routes/` | Associe une URL et une méthode HTTP à une fonction. |

### Lien livre → catégorie

```js
category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true
}
```

- `ObjectId` : le livre stocke l'identifiant de sa catégorie.
- `ref: "Category"` : indique le modèle lié.
- `required: true` : oblige les nouveaux livres à avoir une catégorie.
- `Book.find().populate("category")` : lit les livres et remplace l'identifiant par les informations de la catégorie dans la réponse.

### Protection JWT

```js
router.post("/", auth, addBook);
```

Express appelle d'abord `auth`. Ce middleware lit le token et vérifie sa signature et son expiration. Si le token est valide, `next()` permet d'appeler `addBook`. Sinon, il répond 401.

`bcrypt.hash()` transforme le mot de passe en hash. `bcrypt.compare()` compare le mot de passe saisi avec ce hash. `jwt.sign()` crée le token après une connexion réussie ; `jwt.verify()` le vérifie sur les routes protégées. Un JWT ne sert pas à cacher un mot de passe : aucun mot de passe n'est placé dedans.

Les fonctions utilisent `async/await` pour attendre les opérations MongoDB. Express 5 transmet automatiquement les erreurs des fonctions async au middleware d'erreur placé à la fin.

## 4. Périmètre de cette version

- API backend uniquement, sans formulaire HTML.
- Catalogue partagé : tout utilisateur connecté peut ajouter, modifier et supprimer les livres, et créer une catégorie. Aucun rôle administrateur ni catalogue privé par utilisateur.
- Les catégories peuvent être créées et consultées. Leur modification/suppression n'est pas incluse.
- Les anciens livres restent dans `booksDB`. Ils ne reçoivent pas automatiquement une catégorie : crée une catégorie puis ajoute son identifiant avec PUT pour chacun d'eux. Une modification d'un ancien livre sans catégorie demandera aussi de renseigner sa catégorie.
- Les tentatives sur les routes d'authentification sont limitées à 30 par IP sur 15 minutes, en mémoire.

## Documentation officielle

- https://mongoosejs.com/docs/populate.html
- https://github.com/auth0/node-jsonwebtoken

## Vérification

Dépendances installées et syntaxe JavaScript vérifiée avec `node --check`. Les 5 tests de `npm test` passent : routes protégées, JWT invalides/expirés, passage avec JWT valide, entrées invalides et validation du modèle Livre. Ces tests ne nécessitent pas MongoDB. Les tests complets avec MongoDB doivent être effectués localement en suivant les étapes ci-dessus ; aucun serveur MongoDB n'était disponible dans l'environnement de préparation.
