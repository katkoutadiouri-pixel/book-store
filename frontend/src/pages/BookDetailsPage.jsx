import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBookById } from '../services/bookService';

export default function BookDetailsPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      try {
        setLoading(true);
        setError(null);
        const data = await getBookById(id, controller.signal);
        if (!controller.signal.aborted) {
          setBook(data);
        }
      } catch  {
        if (!controller.signal.aborted) {
          setError('Livre introuvable.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  if (loading) return <p className="loading">Chargement...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!book) return null;

  return (
    <div className="book-details">
      <h1>{book.title}</h1>
      <p><strong>Auteur :</strong> {book.author}</p>
      <p><strong>Prix :</strong> {book.price} DH</p>
      {book.category?.name && (
        <p><strong>Catégorie :</strong> {book.category.name}</p>
      )}
      <Link to="/books">Retour au catalogue</Link>
    </div>
  );
}
