import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import BooksPage from './pages/BooksPage';
import LoginPage from './pages/LoginPage';
import ContactPage from './pages/ContactPage';
import ErrorPage from './pages/ErrorPage';
import BookDetailsPage from './pages/BookDetailsPage';
import EditBookPage from './pages/EditBookPage';

import {
  getBooks,
  createBook,
  updateBook,
  deleteBook as removeBook,
} from './services/bookService';

import './App.css';

function App() {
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
        if (!controller.signal.aborted) {
          setBooks(data);
        }
      } catch  {
        if (!controller.signal.aborted) {
          setError('Impossible de charger les livres depuis le serveur.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, []);

  async function addBook(newBook) {
    const savedBook = await createBook(newBook);
    setBooks((previousBooks) => [...previousBooks, savedBook]);
  }

  async function editBook(id, updatedData) {
    const savedBook = await updateBook(id, updatedData);
    setBooks((previousBooks) =>
      previousBooks.map((book) => (book._id === id ? savedBook : book))
    );
  }

  async function deleteBook(id) {
    await removeBook(id);
    setBooks((previousBooks) =>
      previousBooks.filter((book) => book._id !== id)
    );
  }

  return (
    <>
      <Navbar />

      <main className="container">
        <Routes>
          <Route
            path="/"
            element={<HomePage totalBooks={books.length} />}
          />

          <Route
            path="/books"
            element={
              <BooksPage
                books={books}
                loading={loading}
                error={error}
                onAdd={addBook}
                onDelete={deleteBook}
              />
            }
          />

          <Route
            path="/books/:id"
            element={<BookDetailsPage />}
          />

          <Route
            path="/books/:id/edit"
            element={<EditBookPage onUpdate={editBook} />}
          />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
