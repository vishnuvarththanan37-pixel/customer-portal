import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = 'http://localhost:8080/api';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', contactNumber: '', address: ''
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (form.password !== form.confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          contactNumber: form.contactNumber,
          address: form.address,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage('Registration successful! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setErrorMessage(data.message || 'Registration failed');
      }
    } catch {
      setErrorMessage('Unable to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4 text-white">
      <div className="bg-black/40 border border-gray-700/70 shadow-2xl rounded-2xl w-full max-w-2xl p-8 backdrop-blur-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="text-primary text-3xl">🛏️</span>
            <span className="text-xl font-semibold tracking-[0.25em] uppercase">Ocean View</span>
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Customer Registration</p>
        </div>

        <form onSubmit={handleSubmit}>
          {errorMessage && (
            <div className="mb-4 rounded-md bg-primary/10 border border-primary/40 p-3 text-sm text-red-300">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="mb-4 rounded-md bg-emerald-500/10 border border-emerald-500/40 p-3 text-sm text-emerald-200">
              {successMessage}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">Full Name *</label>
              <input type="text" name="name" required value={form.name} onChange={handleChange}
                className="w-full rounded-lg border border-gray-700 bg-black/40 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">Email *</label>
              <input type="email" name="email" required value={form.email} onChange={handleChange}
                className="w-full rounded-lg border border-gray-700 bg-black/40 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">Password * (min 8 characters)</label>
              <input type="password" name="password" required minLength={8} value={form.password} onChange={handleChange}
                className="w-full rounded-lg border border-gray-700 bg-black/40 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">Confirm Password *</label>
              <input type="password" name="confirmPassword" required value={form.confirmPassword} onChange={handleChange}
                className="w-full rounded-lg border border-gray-700 bg-black/40 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-200 mb-1">Contact Number *</label>
            <input type="tel" name="contactNumber" required value={form.contactNumber} onChange={handleChange}
              className="w-full rounded-lg border border-gray-700 bg-black/40 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-200 mb-1">Address *</label>
            <textarea name="address" required rows={3} value={form.address} onChange={handleChange}
              className="w-full rounded-lg border border-gray-700 bg-black/40 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <Link to="/login" className="text-sm text-gray-400 hover:text-white hover:underline underline-offset-4">
              Back to login
            </Link>
            <button
              type="submit" disabled={loading}
              className="inline-flex justify-center items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-lg"
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

