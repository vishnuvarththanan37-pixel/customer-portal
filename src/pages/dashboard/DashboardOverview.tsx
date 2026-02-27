import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const API_URL = 'http://localhost:8080/api';

interface Reservation {
  reservationId: number;
  guestName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  totalCost: number;
  advancePayment: number;
  status: string;
}

export default function DashboardOverview() {
  const { user, sessionId } = useAuth();
  const navigate = useNavigate();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) return;
    fetch(`${API_URL}/reservations/all`, { headers: { 'Session-Id': sessionId } })
      .then(r => r.json())
      .then(d => setReservations(d.reservations || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId]);

  const confirmed = reservations.filter(r => r.status === 'confirmed').length;
  const pending = reservations.filter(r => r.status === 'pending').length;
  const cancelled = reservations.filter(r => r.status === 'cancelled').length;
  const totalSpend = reservations.reduce((s, r) => s + (Number(r.totalCost) || 0), 0);
  const totalAdvance = reservations.reduce((s, r) => s + (Number(r.advancePayment) || 0), 0);
  const balanceDue = totalSpend - totalAdvance;

  const upcoming = reservations
    .filter(r => r.status !== 'cancelled' && r.checkIn && new Date(r.checkIn) >= new Date())
    .sort((a, b) => new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime())
    .slice(0, 5);

  const recent = reservations.slice(0, 5);

  const fmt = (d: string) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const statusCls = (s: string) => {
    if (s === 'confirmed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s === 'pending') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-1">Welcome back, {user?.name} 👋</h2>
          <p className="text-xs text-slate-500">Here's a summary of your reservations at Ocean View Resort.</p>
        </div>
        <button onClick={() => navigate('/dashboard/reservations/add')}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition shadow">
          + Book a Room
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-2 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Total Reservations</p>
          <p className="text-3xl font-bold text-slate-900">{loading ? '…' : reservations.length}</p>
          <p className="text-xs text-slate-400">All time</p>
          <div className="h-1 rounded-full bg-primary/20 mt-1"><div className="h-full bg-primary rounded-full" style={{ width: '100%' }} /></div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-2 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Confirmed</p>
          <p className="text-3xl font-bold text-emerald-600">{loading ? '…' : confirmed}</p>
          <p className="text-xs text-slate-400">Active bookings</p>
          <div className="h-1 rounded-full bg-emerald-100 mt-1"><div className="h-full bg-emerald-500 rounded-full" style={{ width: reservations.length ? `${confirmed / reservations.length * 100}%` : '0%' }} /></div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-2 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Total Spent</p>
          <p className="text-2xl font-bold text-slate-900">{loading ? '…' : `LKR ${totalSpend.toLocaleString()}`}</p>
          <p className="text-xs text-slate-400">Advance paid: LKR {totalAdvance.toLocaleString()}</p>
          <div className="h-1 rounded-full bg-primary/20 mt-1"><div className="h-full bg-primary rounded-full" style={{ width: totalSpend ? `${Math.min(100, totalAdvance / totalSpend * 100)}%` : '0%' }} /></div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-2 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Balance Due</p>
          <p className={`text-2xl font-bold ${balanceDue > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>{loading ? '…' : `LKR ${balanceDue.toLocaleString()}`}</p>
          <p className="text-xs text-slate-400">{balanceDue > 0 ? 'Outstanding at check-in' : 'All paid up ✅'}</p>
          <div className="h-1 rounded-full bg-amber-100 mt-1"><div className="h-full bg-amber-400 rounded-full" style={{ width: totalSpend ? `${Math.min(100, balanceDue / totalSpend * 100)}%` : '0%' }} /></div>
        </div>
      </div>

      {/* Status summary pills */}
      {!loading && reservations.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Confirmed', count: confirmed, cls: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
            { label: 'Pending', count: pending, cls: 'bg-amber-50 border-amber-200 text-amber-700' },
            { label: 'Cancelled', count: cancelled, cls: 'bg-slate-100 border-slate-300 text-slate-600' },
          ].map(s => (
            <span key={s.label} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${s.cls}`}>
              {s.label}: {s.count}
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Reservations */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">📅 Upcoming Stays</h3>
            <button onClick={() => navigate('/dashboard/reservations')} className="text-xs text-primary hover:underline">View all →</button>
          </div>
          {loading ? (
            <p className="text-xs text-slate-400 py-4 text-center">Loading…</p>
          ) : upcoming.length === 0 ? (
            <div className="py-8 text-center text-slate-500">
              <p className="text-sm mb-3">No upcoming stays</p>
              <button onClick={() => navigate('/dashboard/reservations/add')}
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary/90 transition">
                + Book a Room
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map(r => (
                <div key={r.reservationId} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">🛏️ {r.roomType}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{fmt(r.checkIn)} → {fmt(r.checkOut)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold border ${statusCls(r.status)}`}>{r.status.toUpperCase()}</span>
                    <p className="text-xs text-slate-500 mt-1">LKR {Number(r.totalCost).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Reservations */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">🕐 Recent Reservations</h3>
            <button onClick={() => navigate('/dashboard/reservations')} className="text-xs text-primary hover:underline">View all →</button>
          </div>
          {loading ? (
            <p className="text-xs text-slate-400 py-4 text-center">Loading…</p>
          ) : recent.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No reservations yet.</p>
          ) : (
            <div className="space-y-3">
              {recent.map(r => (
                <div key={r.reservationId} onClick={() => navigate(`/dashboard/reservations/bill/${r.reservationId}`)}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 cursor-pointer hover:border-primary/30 hover:bg-primary/5 transition">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">#{r.reservationId} · {r.roomType}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{fmt(r.checkIn)} → {fmt(r.checkOut)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">LKR {Number(r.totalCost).toLocaleString()}</p>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold border ${statusCls(r.status)}`}>{r.status.toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">⚡ Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/dashboard/reservations/add')}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition shadow">
            📅 New Reservation
          </button>
          <button onClick={() => navigate('/dashboard/reservations')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
            📋 View All Reservations
          </button>
          <button onClick={() => navigate('/dashboard/profile')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
            👤 My Profile
          </button>
        </div>
      </div>
    </div>
  );
}
