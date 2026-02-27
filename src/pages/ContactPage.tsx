import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const API_URL = 'http://localhost:8080/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(data.message || 'Thank you for your message! We will get back to you soon.');
        setForm({ name: '', email: '', message: '' });
      } else {
        setErrorMessage(data.message || 'Something went wrong. Please try again later.');
      }
    } catch {
      setErrorMessage('Unable to send your message at the moment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark text-white">
      <Header />

      {/* Page Header / Hero */}
      <section className="relative h-64 md:h-72 lg:h-80 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/2150497284.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3">
            CONTACT <span className="text-primary">US</span>
          </h1>
          <p className="text-sm md:text-base text-gray-300">
            <Link to="/" className="hover:text-primary transition">Home</Link>
            <span className="mx-2 text-gray-500">/</span>
            <span className="text-primary font-semibold">Contact</span>
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Form */}
          <div className="bg-white/5 rounded-xl p-8 border border-gray-800">
            <h2 className="text-2xl font-bold mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit}>
              {successMessage && (
                <div className="mb-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{successMessage}</div>
              )}
              {errorMessage && (
                <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{errorMessage}</div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input
                  type="text" name="name" required value={form.name} onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input
                  type="email" name="email" required value={form.email} onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium mb-1">Message *</label>
                <textarea
                  name="message" required rows={5} value={form.message} onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full px-4 py-2 bg-primary hover:bg-primary/90 rounded-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div className="bg-white/5 rounded-xl p-8 border border-gray-800">
            <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">📍</span>
                  <h3 className="font-semibold">Address</h3>
                </div>
                <p className="text-gray-300 ml-10">
                  123 Ocean View Drive<br />Coastal City, CC 12345<br />United States
                </p>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">📞</span>
                  <h3 className="font-semibold">Phone</h3>
                </div>
                <p className="text-gray-300 ml-10">
                  <a href="tel:+1234567890" className="hover:text-primary transition">+1 (234) 567-8900</a>
                </p>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">✉️</span>
                  <h3 className="font-semibold">Email</h3>
                </div>
                <p className="text-gray-300 ml-10">
                  <a href="mailto:info@oceanviewrestaurant.com" className="hover:text-primary transition">
                    info@oceanviewrestaurant.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

