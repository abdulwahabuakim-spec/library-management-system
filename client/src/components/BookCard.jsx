import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
      <h3>
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h3>
      <p>{book.author}</p>
      <p>{book.genre?.name || ''}</p>
      <Link to={`/books/${book.id}`}>View details</Link>
    </div>
  );
}
