import { useState, useEffect } from 'react';
import { getCategories } from '../services/bookService';

export default function BookForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    getCategories()
      .then((data) => {
        setCategories(data);
        if (data.length > 0) setCategory(data[0]._id);
      })
      .catch(() => setError('Impossible de charger les catégories.'));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      title.trim() === '' ||
      author.trim() === '' ||
      !category ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      setError('Veuillez remplir tous les champs correctement.');
      return;
    }

    const newBook = {
      title: title.trim(),
      author: author.trim(),
      price: Number(price),
      category,
    };

    try {
      setSubmitting(true);
      setError(null);
      await onAdd(newBook);

      setTitle('');
      setAuthor('');
      setPrice('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de l'ajout (vérifiez que vous êtes connecté)."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="book-form" onSubmit={handleSubmit}>
      <h2>Ajouter un livre</h2>

      <label htmlFor="title">Titre</label>
      <input
        id="title"
        type="text"
        value={title}
        required
        onChange={(event) => setTitle(event.target.value)}
      />

      <label htmlFor="author">Auteur</label>
      <input
        id="author"
        type="text"
        value={author}
        required
        onChange={(event) => setAuthor(event.target.value)}
      />

      <label htmlFor="price">Prix</label>
      <input
        id="price"
        type="number"
        min="0.01"
        step="0.01"
        value={price}
        required
        onChange={(event) => setPrice(event.target.value)}
      />

      <label htmlFor="category">Catégorie</label>
      <select
        id="category"
        value={category}
        required
        onChange={(event) => setCategory(event.target.value)}
      >
        <option value="">-- Choisir une catégorie --</option>
        {categories.map((cat) => (
          <option key={cat._id} value={cat._id}>
            {cat.name || cat.title || cat._id}
          </option>
        ))}
      </select>

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Ajout en cours...' : 'Ajouter le livre'}
      </button>
    </form>
  );
}
