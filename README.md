# book-store
 # Compte rendu – Atelier 3 : Consommation d’une API REST avec React

**Projet Book Store : Axios, `useEffect` et connexion avec le back-end Express / MongoDB**

* **Université :** Université Mundiapolis
* **Filière :** Licence 3LIA – Développement (DEV) | Développement Web Avancé
* **Réalisé par :** DIOURI AYAD KAWTAR
* **Encadrant :** ABDLMAJID BOUSSELHAM
* **Année universitaire :** 2026–2027

---

## 1. Introduction

Dans les ateliers précédents, l'application React **Book Store** fonctionnait uniquement avec une liste de livres stockée en mémoire dans le state local (`id: 1, 2, 3...`). Dès qu'on actualisait la page, tous les ajouts et suppressions disparaissaient, car rien n'était relié à la base de données.

Le but de cet Atelier 3 est de connecter le front-end React à notre API REST développée avec Node.js, Express et MongoDB pour que les données soient réellement enregistrées. Concrètement, le travail a consisté à :
* installer et configurer **Axios** dans un dossier `services` dédié (`api.js` et `bookService.js`) ;
* charger la liste des livres depuis MongoDB au démarrage avec le hook **`useEffect`** ;
* gérer l'affichage pendant le chargement (`loading`) et en cas d'erreur réseau (`error`) ;
* implémenter toutes les opérations **CRUD** (affichage, détails, ajout, modification et suppression) ;
* autoriser les requêtes entre React (port `5173`) et Express (port `3000`) avec **CORS**.

---

## 2. Environnement et organisation du projet

### 2.1 Outils utilisés

| Élément | Technologie / version |
| :--- | :--- |
| **Front-end** | React 19, Vite, React Router DOM 7, Axios |
| **Back-end** | Node.js, Express 5, Mongoose 9 |
| **Base de données** | MongoDB (base `booksDB` en local) |
| **Sécurité** | JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit` |
| **Tests & débogage** | Postman, DevTools du navigateur (Console et onglet Network) |
| **Éditeur** | Visual Studio Code |

### 2.2 Architecture du projet

Le projet est organisé en deux dossiers séparés à la racine de `book-store` : `back-end` (serveur API Express) et `frontend` (interface React). React n'accède jamais directement à MongoDB : chaque action passe par une requête HTTP vers Express, qui interroge Mongoose et renvoie la réponse au format JSON.

Pour ne pas mélanger les appels réseau avec l'affichage des pages, j'ai créé le dossier `src/services/` qui contient `api.js` (configuration d'Axios et du token JWT) et `bookService.js` (les fonctions CRUD).

```text
frontend/src/
├── components/   Navbar.jsx, BookCard.jsx, BookForm.jsx
├── pages/        HomePage.jsx, BooksPage.jsx, BookDetailsPage.jsx,
│                 EditBookPage.jsx, LoginPage.jsx, ContactPage.jsx, ErrorPage.jsx
├── services/     api.js, bookService.js
├── App.jsx
└── App.css
```

---

## 3. Vérification du back-end et tests Postman

### 3.1 Démarrage du serveur et modèle de données

Avant de travailler sur React, j'ai démarré MongoDB puis lancé le serveur Express depuis le dossier `back-end` avec `npm run dev`. Le serveur se connecte à `mongodb://127.0.0.1:27017/booksDB` et écoute sur `http://localhost:3000`.

Dans le modèle Mongoose (`models/Livre.js`), chaque livre possède les champs `title`, `author`, `price`, `published_date` ainsi qu'une référence obligatoire `category` (`ObjectId` d'une catégorie existante).

| Méthode | Route | Rôle | Token JWT |
| :--- | :--- | :--- | :--- |
| `GET` | `/books` (ou `/api/books`) | Récupérer tous les livres (avec `populate` sur `category`) | Non |
| `GET` | `/books/:id` | Récupérer le détail d'un livre par son `_id` | Non |
| `POST` | `/books` | Ajouter un nouveau livre | Oui (`auth`) |
| `PUT` | `/books/:id` | Modifier un livre existant | Oui (`auth`) |
| `DELETE` | `/books/:id` | Supprimer un livre | Oui (`auth`) |
| `GET` | `/categories` | Récupérer la liste des catégories | Non |
| `POST` | `/auth/signin` | Connexion et récupération du token JWT | Non |

### 3.2 Tests sur Postman

J'ai testé les endpoints dans Postman avant de coder la partie Axios : récupération de la liste en `GET`, connexion via `/signin` pour récupérer un token Bearer, puis création d'un livre en `POST` avec un corps JSON :

```json
{
  "title": "Learning React",
  "author": "Alex Banks",
  "price": 180,
  "category": "6b298b98629a0f700adfe67f"
}
```

Le serveur renvoie le livre enregistré avec son identifiant unique `_id` généré par MongoDB. C'est cet `_id` que j'utilise ensuite dans React à la place des anciens identifiants numériques.
<img width="1020" height="537" alt="image" src="https://github.com/user-attachments/assets/9b7a9211-a361-4481-ad32-b2ce90dd5ce2" />

<img width="1020" height="536" alt="image" src="https://github.com/user-attachments/assets/a2b6644e-0873-4c7b-b78d-c3cfed65c7f1" />

## 4. Configuration de CORS

Comme le front-end Vite tourne sur `http://localhost:5173` et le back-end sur `http://localhost:3000`, le navigateur bloque par défaut les appels entre ces deux ports différents (politique *Same-Origin*). J'ai installé le package `cors` dans le back-end (`npm install cors`) et je l'ai activé dans `server.js` / `app.js` avant la déclaration des routes :

```javascript
import cors from "cors";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
```

Il faut bien placer `app.use(cors(...))` avant les routes et redémarrer le serveur Express pour que l'en-tête `Access-Control-Allow-Origin` soit renvoyé au navigateur.

---

## 5. Création des services Axios (`api.js` et `bookService.js`)

### 5.1 Configuration de l'instance Axios (`src/services/api.js`)

Après avoir installé Axios (`npm install axios`) dans le dossier `frontend`, j'ai créé `src/services/api.js`. Ce fichier centralise l'adresse du serveur et ajoute automatiquement le token JWT stocké dans le `localStorage` à chaque requête grâce à un intercepteur :

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### 5.2 Fonctions d'appel à l'API (`src/services/bookService.js`)

Dans `src/services/bookService.js`, chaque fonction effectue une requête HTTP et retourne directement `response.data`. Les fonctions de lecture prennent aussi un paramètre `signal` pour pouvoir annuler la requête si l'utilisateur quitte la page avant la fin du chargement :

```javascript
import api from './api';

export async function getBooks(signal) {
  const response = await api.get('/books', { signal });
  return response.data;
}

export async function getBookById(id, signal) {
  const response = await api.get(`/books/${id}`, { signal });
  return response.data;
}

export async function createBook(book) {
  const response = await api.post('/books', book);
  return response.data;
}

export async function updateBook(id, book) {
  const response = await api.put(`/books/${id}`, book);
  return response.data;
}

export async function deleteBook(id) {
  await api.delete(`/books/${id}`);
}

export async function getCategories() {
  const response = await api.get('/categories');
  return response.data;
}
```

---

## 6. Chargement des livres avec `useEffect` et gestion d'états

Dans `App.jsx`, j'ai remplacé le tableau statique initial par un tableau vide `useState([])` et j'ai ajouté deux états `loading` et `error`. Le hook `useEffect` avec un tableau de dépendances vide (`[]`) lance le chargement une seule fois au montage du composant :

```javascript
const [books, setBooks] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  const controller = new AbortController();

  async function loadBooks() {
    try {
      setLoading(true);
      setError(null);
      const data = await getBooks(controller.signal);
      if (!controller.signal.aborted) setBooks(data);
    } catch {
      if (!controller.signal.aborted) {
        setError('Impossible de charger les livres depuis le serveur.');
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  loadBooks();
  return () => controller.abort();
}, []);
```

Dans `BooksPage.jsx`, si `loading` est vrai, un message « Chargement des livres... » s'affiche. Si le serveur est arrêté, `error` affiche un message d'alerte en rouge. Sinon, la liste des `BookCard` s'affiche avec `key={book._id}`.
<img width="1020" height="504" alt="image" src="https://github.com/user-attachments/assets/41d997c2-f3c4-48b9-8c8f-2822e59111ec" />


<img width="1020" height="536" alt="image" src="https://github.com/user-attachments/assets/648b983f-2f86-47bb-9af6-e208effc3aa3" />

### Réponses aux questions de compréhension (Tâche 10)

| Question | Réponse |
| :--- | :--- |
| **1. Quelle méthode HTTP a été utilisée ?** | La méthode `GET` (via `api.get('/books')`). |
| **2. Quel est le code de statut retourné ?** | `200` (OK) lorsque la requête réussit. |
| **3. Quel est le format des données reçues ?** | Le format `JSON` (un tableau d'objets représentant les livres). |
| **4. Quel est le rôle du hook `useEffect` ?** | Déclencher l'appel API une seule fois après le premier affichage du composant (avec `[]`) et éviter une boucle infinie de requêtes. |
| **5. Pourquoi faut-il appeler `setBooks` ?** | Pour enregistrer les données reçues dans le state React et forcer le rafraîchissement de l'affichage à l'écran. |

---

## 7. Implémentation des opérations CRUD

### 7.1 Ajout d'un livre (`POST`)
Dans `BookForm.jsx`, j'ai retiré `crypto.randomUUID()` car MongoDB crée lui-même l'identifiant `_id`. Comme le back-end demande une catégorie existante, le formulaire charge les catégories au démarrage via `getCategories()` et propose une liste déroulante `<select>`. Lors de la validation, `addBook` appelle `createBook(newBook)` et ajoute le livre retourné au state React.

<img width="1020" height="503" alt="image" src="https://github.com/user-attachments/assets/90839faf-823d-4b33-9f3c-2e2e4457ee4a" />

7.2 Suppression d'un livre (DELETE)

Quand l'utilisateur clique sur « Supprimer » dans BookCard.jsx et confirme avec window.confirm, la fonction deleteBook envoie DELETE /books/:id. Le livre n'est retiré de la liste (via filter) que si la requête réussit ; en cas d'erreur (par exemple token manquant ou serveur coupé), une alerte s'affiche et la carte reste visible.

7.3 Consultation des détails (GET par id)

La page BookDetailsPage.jsx récupère l'identifiant dans l'URL grâce à useParams() et appelle directement getBookById(id) dans un useEffect dépendant de [id]. Ainsi, même si on actualise la page /books/:id directement dans le navigateur, les informations du livre s'affichent correctement.

<img width="1020" height="499" alt="image" src="https://github.com/user-attachments/assets/758b1d60-c823-4ebf-8c2a-219753ee3283" />


7.4 Modification d'un livre – Travail en autonomie (PUT)
Pour la partie 12 en autonomie, j'ai ajouté la route /books/:id/edit dans App.jsx, un lien « Modifier » dans BookCard.jsx et créé la page EditBookPage.jsx. Au chargement, la page récupère les données actuelles du livre et la liste des catégories avec Promise.all pour pré-remplir le formulaire. À la soumission, updateBook envoie une requête PUT /books/:id, met à jour le livre concerné dans App.jsx avec map(), puis redirige vers /books avec useNavigate().
async function editBook(id, updatedData) {
  const savedBook = await updateBook(id, updatedData);
  setBooks((previousBooks) =>
    previousBooks.map((book) => (book._id === id ? savedBook : book))
  );
}

<img width="1020" height="504" alt="image" src="https://github.com/user-attachments/assets/daab0bfe-039c-4261-a463-23a2e1a1b12a" />


8. Tests de validation


N°	Test effectué	Résultat observé
1	Ouvrir /books avec le back-end démarré	Les livres enregistrés dans MongoDB s'affichent.
2	Ajouter un livre puis actualiser la page (F5)	Le livre reste affiché (persistance en base).
3	Modifier le titre ou le prix d'un livre	La modification est enregistrée et visible dans la liste.
4	Supprimer un livre puis actualiser la page	Le livre est bien supprimé de MongoDB.
5	Couper le serveur Express et recharger /books	Le message d'erreur s'affiche proprement.
6	Tenter un ajout/suppression sans token JWT valide	Le back-end renvoie 401 et un message d'erreur apparaît.

<img width="1020" height="535" alt="image" src="https://github.com/user-attachments/assets/99525294-1b62-44c8-9301-281982e70947" />



9. Difficultés rencontrées et solutions

• Identifiants id vs _id : Au début, la navigation vers les détails et la suppression ne marchaient pas car mon code utilisait book.id au lieu de book._id renvoyé par MongoDB. J'ai corrigé cela dans BookCard.jsx, BooksPage.jsx et App.jsx.
• Champ obligatoire category : Le modèle Mongoose Livre exige un ObjectId de catégorie valide. J'ai donc ajouté la récupération des catégories (getCategories) pour afficher une liste déroulante dans BookForm.jsx et EditBookPage.jsx.
• Authentification JWT sur POST, PUT et DELETE : Les routes d'écriture du back-end sont protégées par le middleware auth. J'ai mis en place un intercepteur Axios dans api.js pour joindre automatiquement le token du localStorage.
• Erreurs CORS et ESLint : J'ai dû placer app.use(cors(...)) avant les routes dans server.js pour autoriser le port 5173, et nettoyer les blocs catch (err) inutilisés qui déclenchaient des avertissements ESLint dans VS Code.

10. Conclusion

Cet atelier m'a permis de rendre l'application book-store fonctionnelle de bout en bout avec des données persistantes dans MongoDB. Séparer les appels Axios dans le dossier services et gérer proprement les états loading et error rend le code plus clair et plus facile à maintenir. Pour aller plus loin, il reste à connecter complètement le formulaire de LoginPage.jsx à l'endpoint /auth/signin pour enregistrer le token automatiquement depuis l'interface.
