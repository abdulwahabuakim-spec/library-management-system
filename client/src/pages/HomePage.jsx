import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [sort, setSort] = useState('');
  const handleSearch = useCallback((v) => setSearch(v), []);

  useEffect(() => {
    axios.get(`${API}/genres`).then((r) => setGenres(Array.isArray(r.data) ? r.data : [])).catch(() => setGenres([]));
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <h1>Library</h1>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <SearchBar onSearch={handleSearch} />
        <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort: Default</option>
          <option value="title">Sort by Title</option>
          <option value="author">Sort by Author</option>
        </select>
      </div>
      <BookGrid search={search} genreId={genreId} sort={sort} />
    </div>
  );
}
