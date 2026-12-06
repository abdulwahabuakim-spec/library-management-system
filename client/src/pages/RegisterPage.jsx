import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services_api';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      const m = err.response?.data?.message;
      setMsg(Array.isArray(m) ? m.join(', ') : m || 'Registration failed.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <h2>Register</h2>
      {msg && <p style={{ color: 'crimson' }}>{msg}</p>}
      <input name="name" placeholder="Full name" value={formData.name} onChange={handleChange} required />
      <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
      <button type="submit">Register</button>
      <p>Have an account? <Link to="/login">Login</Link></p>
    </form>
  );
}
