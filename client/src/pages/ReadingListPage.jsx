import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services_api';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const requestBorrow = async (book) => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    try {
      await api.post('/borrow-requests', { bookId: book.id });
      setMsg(`Borrow request sent for "${book.title}".`);
    } catch (err) {
      const m = err.response?.data?.message;
      setMsg(Array.isArray(m) ? m.join(', ') : m || 'Request failed.');
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 640 }}>
      <h2>My Reading List ({readingList.length})</h2>
      {msg && <p>{msg}</p>}
      {readingList.length === 0 ? (
        <p>Nothing here yet. <Link to="/books">Browse books</Link></p>
      ) : (
        <>
          {readingList.map((book) => (
            <div key={book.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginBottom: 12 }}>
              <strong>{book.title}</strong>
              <p style={{ margin: '4px 0' }}>{book.author}</p>
              <button onClick={() => requestBorrow(book)}>Request to borrow</button>{' '}
              <button onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}>Remove</button>
            </div>
          ))}
          <button onClick={() => dispatch({ type: 'CLEAR_LIST' })}>Clear list</button>
        </>
      )}
    </div>
  );
}
