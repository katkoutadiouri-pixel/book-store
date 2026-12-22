import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../services/bookService';

export default function BooksPage({ books, loading, error, onAdd, onDelete }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadCategories() {
      try {
        const cats = await getCategories();
        setCategories(cats);
      } catch {
        // Ignore si les catégories ne sont pas accessibles
      }
    }
    loadCategories();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      title.trim() === '' ||
      author.trim() === '' ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      setFormError('Veuillez remplir tous les champs correctement.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      await onAdd({
        title: title.trim(),
        author: author.trim(),
        price: Number(price),
        ...(category ? { category } : {}),
      });
      setTitle('');
      setAuthor('');
      setPrice('');
      setCategory('');
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Impossible d'ajouter le livre."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="loading">Chargement des livres...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <h1>Catalogue des livres ({books.length})</h1>

      <form className="book-form" onSubmit={handleSubmit}>
        <h2>Ajouter un livre</h2>

        <label htmlFor="title">Titre</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Learning React"
          required
        />

        <label htmlFor="author">Auteur</label>
        <input
          id="author"
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Ex: Alex Banks"
          required
        />

        <label htmlFor="price">Prix (DH)</label>
        <input
          id="price"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="0.01"
          step="0.01"
          placeholder="Ex: 180"
          required
        />

        <label htmlFor="category">Catégorie</label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">-- Choisir une catégorie --</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name || cat.title || cat._id}
            </option>
          ))}
        </select>

        {formError && <p className="error">{formError}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Ajout en cours...' : 'Ajouter le livre'}
        </button>
      </form>

      {books.length === 0 ? (
        <p>Aucun livre disponible dans le catalogue.</p>
      ) : (
        <div className="books-grid">
          {books.map((book) => (
            <div key={book._id} className="book-card">
              <h3>{book.title}</h3>
              <p><strong>Auteur :</strong> {book.author}</p>
              <p><strong>Prix :</strong> {book.price} DH</p>
              {book.category && (
                <p>
                  <strong>Catégorie :</strong>{' '}
                  {book.category.name || book.category.title || book.category}
                </p>
              )}

              <div className="book-actions">
                <Link to={`/books/${book._id}`}>Détails</Link>
                {' | '}
                <Link to={`/books/${book._id}/edit`}>Modifier</Link>
                {' | '}
                <button
                  type="button"
                  onClick={() => onDelete(book._id)}
                  className="btn-delete"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
