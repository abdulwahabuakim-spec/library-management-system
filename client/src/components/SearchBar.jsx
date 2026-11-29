import { useState, useEffect } from 'react';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => onSearch(value), 400);
    return () => clearTimeout(timer);
  }, [value, onSearch]);
  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder="Search by title or author..."
      style={{ padding: 10, width: '100%', maxWidth: 400 }}
    />
  );
}
