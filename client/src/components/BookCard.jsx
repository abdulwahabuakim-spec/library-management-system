import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList();
  const inList = readingList.some((b) => b.id === book.id);

  const handleToggle = () => {
    if (inList) {
      dispatch({ type: 'REMOVE_BOOK', payload: book.id });
    } else {
      dispatch({
        type: 'ADD_BOOK',
        payload: { id: book.id, title: book.title, author: book.author },
      });
    }
  };

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
      <h3>
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h3>
      <p>{book.author}</p>
      <p>{book.genre?.name || ''}</p>
      <Link to={`/books/${book.id}`}>View details</Link>
      <div style={{ marginTop: 8 }}>
        <button onClick={handleToggle}>
          {inList ? 'Remove from Reading List' : 'Add to Reading List'}
        </button>
      </div>
    </div>
  );
}
