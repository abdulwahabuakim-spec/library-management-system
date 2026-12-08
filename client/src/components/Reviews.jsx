import { useCallback, useEffect, useState } from 'react';
import api from '../services_api';

function currentUser() {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const payload = JSON.parse(
      atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
    );
    return { userId: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}

function Stars({ value }) {
  const full = Math.round(value);
  return (
    <span aria-label={`${value} out of 5`} style={{ color: '#f5a623' }}>
      {'★'.repeat(full)}
      {'☆'.repeat(5 - full)}
    </span>
  );
}

export default function Reviews({ bookId }) {
  const [data, setData] = useState({ average: 0, count: 0, reviews: [] });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');
  const user = currentUser();

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/books/${bookId}/reviews`);
      setData(res.data);
    } catch {
      setMsg('Could not load reviews.');
    }
  }, [bookId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!user) {
      setMsg('Please log in to leave a review.');
      return;
    }
    if (rating < 1) {
      setMsg('Pick a star rating first.');
      return;
    }
    try {
      await api.post(`/books/${bookId}/reviews`, {
        rating,
        comment: comment || undefined,
      });
      setMsg('Review saved.');
      setComment('');
      load();
    } catch (err) {
      const m = err.response?.data?.message;
      setMsg(Array.isArray(m) ? m.join(', ') : m || 'Could not save review.');
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/reviews/${id}`);
      load();
    } catch {
      setMsg('Could not delete review.');
    }
  };

  return (
    <div style={{ marginTop: 24, maxWidth: 560 }}>
      <h3>Reviews</h3>
      <p>
        <Stars value={data.average} />{' '}
        {data.count ? `${data.average} / 5 (${data.count})` : 'No reviews yet'}
      </p>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              style={{
                fontSize: 24,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: n <= rating ? '#f5a623' : '#bbb',
              }}
            >
              ★
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          maxLength={1000}
          placeholder="Write a short review (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button type="submit">Save review</button>
        {msg && <p>{msg}</p>}
      </form>

      {data.reviews.map((r) => (
        <div key={r.id} style={{ borderTop: '1px solid #ddd', padding: '8px 0' }}>
          <strong>{r.user.name}</strong> <Stars value={r.rating} />
          {r.comment && <p style={{ margin: '4px 0' }}>{r.comment}</p>}
          {user && (user.userId === r.userId || user.role === 'LIBRARIAN') && (
            <button onClick={() => remove(r.id)}>Delete</button>
          )}
        </div>
      ))}
    </div>
  );
}
