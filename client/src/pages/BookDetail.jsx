import LoadingMessage from '../components/LoadingMessage';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Reviews from '../components/Reviews';

const API = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${API}/books/${id}`)
      .then((r) => setBook(r.data))
      .catch(() => setError('Book not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingMessage />;
  if (error) return <p>{error} <Link to="/">Back</Link></p>;
  if (!book) return <p>Book not found.</p>;

  return (
    <div style={{ padding: 16 }}>
      <Link to="/">Back to books</Link>
      <h1>{book.title}</h1>
      <p><b>Author:</b> {book.author}</p>
      <p><b>Genre:</b> {book.genre?.name || '—'}</p>
      {book.description && <p>{book.description}</p>}
      {book.publishedYear && <p><b>Year:</b> {book.publishedYear}</p>}
      {book.isbn && <p><b>ISBN:</b> {book.isbn}</p>}
      <Reviews bookId={book.id} />
    </div>
  );
}
