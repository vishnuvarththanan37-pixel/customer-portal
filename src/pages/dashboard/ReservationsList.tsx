import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const API_URL = 'http://localhost:8080/api';

interface Reservation {
  reservationId: number;
  guestName: string;
  address: string;
  contactNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  totalCost: number;
  advancePayment: number;
  status: string;
}

export default function ReservationsList() {
  const { sessionId } = useAuth();
  const navigate = useNavigate();

  const [all, setAll] = useState<Reservation[]>([]);
  const [list, setList] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const PAGE_SIZE = 8;
  const [page, setPage] = useState(1);
  const pages = Math.ceil(list.length / PAGE_SIZE);
  const paged = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/reservations/all`, {
        headers: sessionId ? { 'Session-Id': sessionId } : {},
      });
      const d = await res.json();
      const data: Reservation[] = d.reservations || [];
      setAll(data);
      applyFilter(data, statusFilter, searchTerm);
    } catch {
      setErrorMessage('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (data: Reservation[], status: string, term: string) => {
    let f = [...data];
    if (status !== 'all') f = f.filter(r => r.status === status);
    if (term.trim()) {
      const t = term.toLowerCase();
      f = f.filter(r => r.guestName?.toLowerCase().includes(t) || String(r.reservationId).includes(t));
    }
    setList(f);
    setPage(1);
  };

  const onStatusChange = (v: string) => { setStatusFilter(v); applyFilter(all, v, searchTerm); };
  const onSearch = (v: string) => { setSearchTerm(v); applyFilter(all, statusFilter, v); };
  const resetFilters = () => { setStatusFilter('all'); setSearchTerm(''); setList(all); setPage(1); };

  const openCancel = (r: Reservation) => { setCancelTarget(r); setErrorMessage(''); };
  const closeCancel = () => { setCancelTarget(null); setCancelling(false); };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setErrorMessage('');
    try {
      const res = await fetch(`${API_URL}/reservations/cancel/${cancelTarget.reservationId}`, {
        method: 'PUT',
        headers: sessionId ? { 'Session-Id': sessionId } : {},
      });
      const d = await res.json();
      if (!res.ok || d.success === false) throw new Error(d.message || 'Failed to cancel');
      setSuccessMessage(`Reservation #${cancelTarget.reservationId} cancelled successfully`);
      closeCancel();
      await load();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (e: any) {
      setErrorMessage(e?.message || 'Failed to cancel reservation');
      setCancelling(false);
    }
  };

  const fmt = (d: string) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const nights = (ci: string, co: string) => ci && co
    ? Math.max(1, Math.round((new Date(co).getTime() - new Date(ci).getTime()) / 86400000))
    : 0;
  const statusCls = (s: string) => {
    if (s === 'confirmed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s === 'pending') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (s === 'cancelled') return 'bg-slate-100 text-slate-600 border-slate-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="text-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">My Reservations</h2>
          <p className="text-xs text-slate-500 mt-1">Dashboard › Reservations — {all.length} total</p>
        </div>
        <button onClick={() => navigate('/dashboard/reservations/add')}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition shadow">
          + Book a Room
        </button>
      </div>

      {errorMessage && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700 flex gap-2">⚠️ {errorMessage}</div>}
      {successMessage && <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700 flex gap-2">✅ {successMessage}</div>}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🚫</span>
              <h3 className="text-base font-bold text-slate-900">Cancel Reservation</h3>
            </div>
            <p className="text-sm text-slate-600 mb-3">Are you sure you want to cancel this reservation?</p>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 mb-4 text-sm space-y-1.5">
              <p><span className="text-xs text-slate-500">Reservation</span><br /><strong className="text-slate-900">#{cancelTarget.reservationId}</strong></p>
              <p><span className="text-xs text-slate-500">Room Type</span><br /><strong className="text-slate-900">🛏️ {cancelTarget.roomType}</strong></p>
              <p><span className="text-xs text-slate-500">Dates</span><br /><strong className="text-slate-900">{fmt(cancelTarget.checkIn)} → {fmt(cancelTarget.checkOut)}</strong></p>
              <p><span className="text-xs text-slate-500">Total Cost</span><br /><strong className="text-primary">LKR {Number(cancelTarget.totalCost).toLocaleString(undefined,{minimumFractionDigits:2})}</strong></p>
              {Number(cancelTarget.advancePayment) > 0 && (
                <p><span className="text-xs text-slate-500">Advance Paid</span><br /><strong className="text-amber-600">LKR {Number(cancelTarget.advancePayment).toLocaleString(undefined,{minimumFractionDigits:2})}</strong></p>
              )}
            </div>
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-5">
              ⚠️ This action cannot be undone. The reservation will be marked as <strong>Cancelled</strong>.
            </p>
            <div className="flex gap-3">
              <button onClick={closeCancel} disabled={cancelling}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-60">
                Keep It
              </button>
              <button onClick={confirmCancel} disabled={cancelling}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition disabled:opacity-60">
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-5 shadow-sm flex flex-wrap gap-3">
        <input
          value={searchTerm}
          onChange={e => onSearch(e.target.value)}
          placeholder="Search by name or ID..."
          className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/60"
        />
        <select value={statusFilter} onChange={e => onStatusChange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/60">
          <option value="all">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button onClick={resetFilters}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
          ↻ Reset
        </button>
        <p className="self-center text-xs text-slate-500 w-full">Showing {list.length} of {all.length}</p>
      </div>

      {loading && (
        <div className="py-16 text-center text-slate-500 text-sm">
          <div className="text-4xl mb-3">⏳</div>Loading your reservations...
        </div>
      )}

      {/* Cards view — each reservation as a card */}
      {!loading && paged.length > 0 && (
        <div className="space-y-4">
          {paged.map(r => {
            const advance = Number(r.advancePayment) || 0;
            const total = Number(r.totalCost) || 0;
            const balance = total - advance;
            const pct = total > 0 ? Math.min(100, (advance / total) * 100) : 0;
            const n = nights(r.checkIn, r.checkOut);
            return (
              <div key={r.reservationId} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-primary/30 transition">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  {/* Left: Main info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-xs text-slate-400">#{r.reservationId}</span>
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${statusCls(r.status)}`}>
                        {r.status.toUpperCase()}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mb-1">🛏️ {r.roomType} Room</h3>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                      <span>👤 {r.guestName}</span>
                      <span>📞 {r.contactNumber}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                      <span>📅 Check-in: <strong className="text-slate-800">{fmt(r.checkIn)}</strong></span>
                      <span>📅 Check-out: <strong className="text-slate-800">{fmt(r.checkOut)}</strong></span>
                      <span>🌙 {n} night{n !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {/* Right: Costs */}
                  <div className="text-right min-w-[160px]">
                    <p className="text-xs text-slate-500 mb-1">Total Cost</p>
                    <p className="text-xl font-bold text-slate-900">LKR {total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    {advance > 0 && (
                      <p className="text-xs text-emerald-600 mt-0.5">Advance: LKR {advance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    )}
                    {balance > 0 && r.status !== 'cancelled' && (
                      <p className="text-xs text-amber-600 mt-0.5">Balance: LKR {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    )}
                    {balance <= 0 && r.status !== 'cancelled' && (
                      <p className="text-xs text-emerald-600 mt-0.5">✅ Fully Paid</p>
                    )}
                  </div>
                </div>

                {/* Payment progress bar */}
                {total > 0 && r.status !== 'cancelled' && (
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                      <span>Payment Progress</span>
                      <span>{pct.toFixed(0)}% paid</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${pct >= 100 ? 'bg-emerald-500' : 'bg-primary'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <button onClick={() => navigate(`/dashboard/reservations/bill/${r.reservationId}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition">
                    🧾 View Bill
                  </button>
                  {r.status !== 'cancelled' && (
                    <button onClick={() => navigate(`/dashboard/reservations/edit/${r.reservationId}`)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition">
                      ✏️ Edit
                    </button>
                  )}
                  {r.status !== 'cancelled' && (
                    <button onClick={() => openCancel(r)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition">
                      🚫 Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && pages > 1 && (
        <div className="flex items-center justify-between mt-5">
          <p className="text-xs text-slate-500">Page {page} of {pages}</p>
          <div className="flex gap-1.5">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition">← Prev</button>
            <button disabled={page === pages} onClick={() => setPage(p => p + 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition">Next →</button>
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading && all.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white py-24 text-center shadow-sm">
          <div className="text-5xl mb-4">🛏️</div>
          <p className="text-lg font-semibold text-slate-700 mb-2">No Reservations Yet</p>
          <p className="text-sm text-slate-500 mb-6">Book your first room and enjoy a premium stay at Ocean View Resort.</p>
          <button onClick={() => navigate('/dashboard/reservations/add')}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition shadow">
            + Make First Reservation
          </button>
        </div>
      )}

      {!loading && all.length > 0 && list.length === 0 && (
        <div className="py-12 text-center text-slate-500 rounded-2xl border border-slate-200 bg-white">
          <p className="text-sm font-semibold">No reservations match your filter.</p>
          <button onClick={resetFilters} className="mt-3 text-xs text-primary hover:underline">Clear filters</button>
        </div>
      )}
    </div>
  );
}
