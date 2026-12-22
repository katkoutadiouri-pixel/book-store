import { Link } from 'react-router-dom';

export default function BookCard({ book, onDelete }) {
  async function handleDelete() {
    if (window.confirm(`Voulez-vous vraiment supprimer "${book.title}" ?`)) {
      try {
        await onDelete(book._id);
      } catch {
        alert("Erreur lors de la suppression (vérifiez que vous êtes connecté).");
      }
    }
  }

  return (
    <div className="book-card">
      <h3>{book.title}</h3>
      <p>Auteur : {book.author}</p>
      <p>Prix : {book.price} DH</p>
      {book.category?.name && <p>Catégorie : {book.category.name}</p>}

      <Link className="details-link" to={`/books/${book._id}`}>
        Voir les détails
      </Link>

      <Link className="edit-link" to={`/books/${book._id}/edit`}>
        Modifier
      </Link>

      <button className="danger" onClick={handleDelete}>
        Supprimer
      </button>
    </div>
  );
}
