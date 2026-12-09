import LoadingMessage from './LoadingMessage';
import { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from './BookCard.jsx';

const API = import.meta.env.VITE_API_URL;

export default function BookGrid({ search, genreId, sort }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    axios
      .get(`${API}/books`, { params: { search: search || undefined, genreId: genreId || undefined } })
      .then((res) => {
        let list = Array.isArray(res.data) ? res.data : res.data.data || [];
        if (sort === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        if (sort === 'author') list = [...list].sort((a, b) => a.author.localeCompare(b.author));
        setBooks(list);
      })
      .catch(() => setError('Failed to load books. Is the API running?'))
      .finally(() => setLoading(false));
  }, [search, genreId, sort]);

  if (loading) return <LoadingMessage />;
  if (error) return <p>{error}</p>;
  if (books.length === 0) return <p>No books found. Try a different search or genre.</p>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
      {books.map((b) => (
        <BookCard key={b.id} book={b} />
      ))}
    </div>
  );
}
