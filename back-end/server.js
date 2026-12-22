import express from 'express';
import cors from 'cors';
import bookRoutes from './routes/book_routes.js';
import categoryRoutes from './routes/category_routes.js';
import authRoutes from './routes/auth_routes.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '20kb' }));

app.use('/api/books', bookRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/auth', authRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route introuvable' }));

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur' });
});

export default app;
