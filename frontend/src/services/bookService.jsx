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
