import { Link } from 'react-router-dom';

export default function HomePage({ totalBooks }) {
  return (
    <div className="hero">
      <h1>Bienvenue dans Book Store</h1>
      <p>Decouvrez notre collection de livres.</p>

      <div className="stat-card">
        <h2>{totalBooks}</h2>
        <p>Livres disponibles</p>
      </div>

      <Link to="/books">
        Consulter le catalogue
      </Link>
    </div>
  );
}
