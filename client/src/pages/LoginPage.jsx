import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services_api';

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await api.post('/auth/login', formData);
      localStorage.setItem('token', res.data.access_token);
      navigate('/books');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Login failed. Check email/password.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <h2>Login</h2>
      {msg && <p style={{ color: 'crimson' }}>{msg}</p>}
      <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
      <button type="submit">Login</button>
      <p>No account? <Link to="/register">Register</Link></p>
    </form>
  );
}
