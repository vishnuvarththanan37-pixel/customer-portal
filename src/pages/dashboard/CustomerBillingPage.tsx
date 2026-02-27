import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const API_URL = 'http://localhost:8080/api';

interface Reservation {
  reservationId: number;
  guestName: string;
  contactNumber: string;
  address: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  totalCost: number;
  advancePayment: number;
  status: string;
  roomId?: number;
  paymentProofUrl?: string;
}

export default function CustomerBillingPage() {
  const { id } = useParams<{ id: string }>();
  const { sessionId, user } = useAuth();
  const navigate = useNavigate();

  const [res, setRes] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!id || !sessionId) return;
    fetch(`${API_URL}/reservations/${id}`, { headers: { 'Session-Id': sessionId } })
      .then(r => r.json())
      .then(d => {
        if (d.success === false) throw new Error(d.message);
        setRes(d.reservation || d);
      })
      .catch(e => setError(e?.message || 'Failed to load reservation'))
      .finally(() => setLoading(false));
  }, [id, sessionId]);

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-slate-500 text-sm">
      <span className="text-3xl mr-3">⏳</span>Loading bill...
    </div>
  );

  if (error || !res) return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-600 text-sm">
      {error || 'Reservation not found.'}
      <div className="mt-4">
        <button onClick={() => navigate('/dashboard/reservations')}
          className="rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition">
          ← Back to Reservations
        </button>
      </div>
    </div>
  );

  const checkIn = new Date(res.checkIn);
  const checkOut = new Date(res.checkOut);
  const nights = Math.max(1, Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000));
  const total = Number(res.totalCost) || 0;
  const advance = Number(res.advancePayment) || 0;
  const balance = total - advance;
  const subtotal = total / 1.10;
  const tax = total - subtotal;
  const requiredAdvance = Math.round(total * 0.3); // 30% suggested advance

  const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const statusCls = (s: string) => {
    if (s === 'confirmed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s === 'pending') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const handleUpload = async () => {
    if (!res || !file || !sessionId) return;
    setUploading(true);
    setUploadError('');
    setUploadSuccess('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const r = await fetch(`${API_URL}/reservations/${res.reservationId}/payment-proof`, {
        method: 'POST',
        headers: { 'Session-Id': sessionId },
        body: formData,
      });
      const d = await r.json();
      if (!r.ok || d.success === false) throw new Error(d.message || 'Failed to upload proof');
      setUploadSuccess('Payment proof uploaded successfully. Your booking will be confirmed by the resort.');
      setFile(null);
      // Refresh reservation to get updated paymentProofUrl / status if changed later
      setRes(prev => prev ? { ...prev, paymentProofUrl: d.url || prev.paymentProofUrl } : prev);
    } catch (e: any) {
      setUploadError(e?.message || 'Failed to upload payment proof');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="text-slate-900 max-w-2xl mx-auto print:max-w-none">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 print:hidden">
        <button onClick={() => navigate('/dashboard/reservations')}
          className="text-xs text-primary hover:underline">← Back to Reservations</button>
        <span className="text-slate-300 text-xs">/</span>
        <span className="text-xs text-slate-500">Reservation #{res.reservationId}</span>
      </div>

      {/* Bill Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-blue-600 px-6 py-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest opacity-80 mb-1">Ocean View Resort</p>
              <h2 className="text-2xl font-bold mb-1">Reservation Invoice</h2>
              <p className="text-sm opacity-80">#{res.reservationId}</p>
            </div>
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold border ${statusCls(res.status)} bg-white`}>
              {res.status.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Guest Info */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Guest Information</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Name</p>
                <p className="font-semibold text-slate-900">{res.guestName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Contact</p>
                <p className="font-semibold text-slate-900">{res.contactNumber}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-slate-500">Address</p>
                <p className="font-semibold text-slate-900">{res.address}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200" />

          {/* Stay Details */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Stay Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Room Type</p>
                <p className="font-semibold text-slate-900">🛏️ {res.roomType}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Nights</p>
                <p className="font-semibold text-slate-900">{nights} night{nights !== 1 ? 's' : ''}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Check-in</p>
                <p className="font-semibold text-slate-900">{fmt(checkIn)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Check-out</p>
                <p className="font-semibold text-slate-900">{fmt(checkOut)}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200" />

          {/* Cost Breakdown */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Cost Breakdown</h3>
            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex justify-between">
                <span>Room Rate × {nights} night{nights !== 1 ? 's' : ''}</span>
                <span className="font-medium">LKR {subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span>Service Tax (10%)</span>
                <span className="font-medium">LKR {tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                <span className="font-bold text-slate-900 text-base">Total Amount</span>
                <span className="font-bold text-primary text-2xl">LKR {total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Payment Status */}
          {res.status !== 'cancelled' && (
            <>
              <div className="border-t border-slate-200" />
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Payment Status</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      {res.status === 'pending' ? 'Advance Required (approx.)' : 'Advance Paid'}
                    </span>
                    <span className={`font-semibold ${advance > 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {res.status === 'pending'
                        ? `LKR ${requiredAdvance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                        : `LKR ${advance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={`font-bold ${balance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {res.status === 'pending'
                        ? 'Status'
                        : balance > 0
                          ? 'Balance Due at Check-in'
                          : '✅ Fully Paid'}
                    </span>
                    <span className={`font-bold text-base ${balance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {res.status === 'pending'
                        ? 'Awaiting resort confirmation'
                        : `LKR ${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                    </span>
                  </div>
                  <div className="mt-2">
                    {res.status !== 'pending' && (
                      <>
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>Payment Progress</span>
                          <span>{total > 0 ? ((advance / total) * 100).toFixed(0) : 0}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full rounded-full ${balance <= 0 ? 'bg-emerald-500' : 'bg-primary'}`}
                            style={{ width: total > 0 ? `${Math.min(100, (advance / total) * 100)}%` : '0%' }} />
                          </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Bank Details & Upload Proof (for pending reservations) */}
          {res.status === 'pending' && (
            <>
              <div className="border-t border-slate-200" />
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">How to Pay Advance</h3>
                  <p className="text-xs text-slate-600 mb-2">
                    Please transfer the advance amount to the resort bank account below and upload your payment receipt.
                    Your booking will be confirmed by the resort staff.
                  </p>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                    <p><strong>Account Name:</strong> Ocean View Resort</p>
                    <p><strong>Bank:</strong> Bank of Ceylon</p>
                    <p><strong>Branch:</strong> Colombo Main</p>
                    <p><strong>Account No:</strong> 1234567890</p>
                    <p><strong>SWIFT Code:</strong> BCEYLKLX</p>
                    <p className="pt-1 text-amber-700 font-semibold">
                      Suggested advance: LKR {requiredAdvance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">Upload Payment Proof</h3>
                  {uploadError && (
                    <div className="mb-2 rounded-lg bg-red-50 border border-red-200 p-2 text-[11px] text-red-700">
                      {uploadError}
                    </div>
                  )}
                  {uploadSuccess && (
                    <div className="mb-2 rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-[11px] text-emerald-700">
                      {uploadSuccess}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={e => setFile(e.target.files?.[0] || null)}
                      className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                    />
                    <button
                      type="button"
                      onClick={handleUpload}
                      disabled={uploading || !file}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary/90 transition disabled:opacity-60"
                    >
                      {uploading ? 'Uploading...' : 'Upload Receipt'}
                    </button>
                  </div>
                  {res.paymentProofUrl && (
                    <p className="mt-2 text-[11px] text-slate-500">
                      Latest proof on file:{' '}
                      <a href={res.paymentProofUrl} target="_blank" rel="noreferrer" className="text-primary underline">
                        View uploaded document
                      </a>
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer actions (screen only) */}
        <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 flex flex-wrap gap-3 print:hidden">
          {res.status !== 'cancelled' && (
            <button onClick={() => navigate(`/dashboard/reservations/edit/${res.reservationId}`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
              ✏️ Edit Reservation
            </button>
          )}
          <button
            onClick={() => navigate('/dashboard/reservations')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            ← All Reservations
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition shadow ml-auto"
          >
            🖨️ Print / Save PDF
          </button>
        </div>
      </div>

      {/* Logged in as */}
      <p className="text-center text-xs text-slate-400 mt-4 print:hidden">
        Viewing as <span className="font-semibold text-slate-600">{user?.name}</span> ({user?.email})
      </p>
    </div>
  );
}

