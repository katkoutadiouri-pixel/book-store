import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBookById, getCategories } from '../services/bookService';

export default function EditBookPage({ onUpdate }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const [bookData, catsData] = await Promise.all([
          getBookById(id, controller.signal),
          getCategories(),
        ]);

        if (!controller.signal.aborted) {
          setTitle(bookData.title);
          setAuthor(bookData.author);
          setPrice(bookData.price);
          setCategory(bookData.category?._id || bookData.category || '');
          setCategories(catsData);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('Impossible de charger les informations du livre.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => controller.abort();
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      title.trim() === '' ||
      author.trim() === '' ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      setError('Informations invalides.');
      return;
    }

    const updatedData = {
      title: title.trim(),
      author: author.trim(),
      price: Number(price),
      ...(category ? { category } : {}),
    };

    try {
      setSaving(true);
      setError(null);
      await onUpdate(id, updatedData);
      navigate('/books');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Impossible de modifier le livre.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="loading">Chargement...</p>;

  return (
    <div>
      <h1>Modifier le livre</h1>

      <form className="book-form" onSubmit={handleSubmit}>
        <label htmlFor="title">Titre</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label htmlFor="author">Auteur</label>
        <input
          id="author"
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          required
        />

        <label htmlFor="price">Prix</label>
        <input
          id="price"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="0.01"
          step="0.01"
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

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </button>
      </form>

      <Link to="/books">Annuler et retourner au catalogue</Link>
    </div>
  );
}
