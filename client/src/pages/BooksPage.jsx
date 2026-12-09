import LoadingMessage from '../components/LoadingMessage';
import { useEffect, useState } from 'react';
import api from '../services_api';

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/books')
      .then((res) => setBooks(res.data))
      .catch(() => setError('Failed to load books. Is your API running on port 3000?'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingMessage />;
  if (error) return <p style={{ padding: 24 }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Books ({books.length})</h2>
      {books.length === 0 && <p>No books yet. Add some in Prisma / API.</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {books.map((b) => (
          <div key={b.id} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
            <h3>{b.title}</h3>
            <p>Author: {b.author}</p>
            <p>Available: {b.availableCopies ?? b.copies ?? '—'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
