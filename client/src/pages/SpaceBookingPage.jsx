import { useState } from 'react';

const SPACES = [
  { id: '1', label: 'Room A (4 seats)' },
  { id: '2', label: 'Room B (6 seats)' },
  { id: '3', label: 'Quiet Study Pod (1 seat)' },
];

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [msg, setMsg] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMsg('');
    if (form.endTime <= form.startTime) {
      setMsg('End time must be after start time.');
      return;
    }
    // The real API call with conflict-checking arrives next week.
    console.log('Booking request:', form);
    setMsg('Booking request ready. It will be sent to the API next week.');
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <h2>Book a Study Space</h2>
      {msg && <p>{msg}</p>}
      <select name="spaceId" value={form.spaceId} onChange={handleChange} required>
        <option value="">Select a study space</option>
        {SPACES.map((s) => (
          <option key={s.id} value={s.id}>{s.label}</option>
        ))}
      </select>
      <input type="date" name="date" value={form.date} onChange={handleChange} required />
      <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
      <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
      <button type="submit">Request Booking</button>
    </form>
  );
}
