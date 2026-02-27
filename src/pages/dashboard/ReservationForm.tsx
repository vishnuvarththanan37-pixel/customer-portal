import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const API_URL = 'http://localhost:8080/api';

interface RoomTypeConfig {
  id: number;
  typeName: string;
  ratePerNight: number;
  maxOccupancy: number;
  description?: string;
}

interface RoomOption {
  roomId: number;
  roomNumber?: string;
  roomType: string;
  isAvailable?: boolean;
  ratePerNight?: number;
}

export default function ReservationForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { sessionId, user } = useAuth();

  const [roomTypeConfigs, setRoomTypeConfigs] = useState<RoomTypeConfig[]>([]);
  const [reservation, setReservation] = useState({
    guestName: user?.name || '',
    contactNumber: '',
    address: '',
    roomType: '',
    checkIn: '',
    checkOut: '',
    roomId: '' as number | '' | undefined,
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [roomsByType, setRoomsByType] = useState<Record<string, RoomOption[]>>({});
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState('');
  const [paymentType, setPaymentType] = useState<'full' | 'advance'>('full');
  const [advanceAmount, setAdvanceAmount] = useState<number>(0);
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([]);
  const [selectedRoomTypes, setSelectedRoomTypes] = useState<string[]>([]);
  const [roomCountByType, setRoomCountByType] = useState<Record<string, number>>({});
  const [proofFile, setProofFile] = useState<File | null>(null);

  const today = new Date().toISOString().split('T')[0];

  // Cost calculation
  const allAvailableRooms: RoomOption[] = Object.values(roomsByType).flat();
  const selectedRoomsForCost = allAvailableRooms.filter(r => selectedRoomIds.includes(r.roomId));
  const nightsCount = reservation.checkIn && reservation.checkOut
    ? Math.max(0, Math.round((new Date(reservation.checkOut).getTime() - new Date(reservation.checkIn).getTime()) / 86400000))
    : 0;
  const totalRatePerNight = selectedRoomsForCost.reduce((sum, r) => sum + (r.ratePerNight ?? 0), 0);
  const estimatedCost = nightsCount * totalRatePerNight * 1.10;

  // Fetch room type configs
  useEffect(() => {
    fetch(`${API_URL}/room-types/all`)
      .then(r => r.json())
      .then(d => {
        const types: RoomTypeConfig[] = d.roomTypes || [];
        setRoomTypeConfigs(types);
      })
      .catch(() => setErrorMessage('Failed to load room types'));
  }, []);

  // Load existing reservation when editing
  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    fetch(`${API_URL}/reservations/${id}`, {
      headers: sessionId ? { 'Session-Id': sessionId } : {},
    })
      .then(r => r.json())
      .then(data => {
        const r = data.reservation || data;
        setReservation({
          guestName: r.guestName || '',
          contactNumber: r.contactNumber || '',
          address: r.address || '',
          roomType: r.roomType || '',
          checkIn: r.checkIn ? new Date(r.checkIn).toISOString().split('T')[0] : '',
          checkOut: r.checkOut ? new Date(r.checkOut).toISOString().split('T')[0] : '',
          roomId: r.roomId ?? '',
        });
        if (data.rooms && Array.isArray(data.rooms) && data.rooms.length > 0) {
          const roomTypes = [...new Set(data.rooms.map((rm: any) => rm.roomType))] as string[];
          setSelectedRoomTypes(roomTypes);
          setSelectedRoomIds(data.rooms.map((rm: any) => rm.roomId));
          const counts: Record<string, number> = {};
          for (const rm of data.rooms) {
            counts[rm.roomType] = (counts[rm.roomType] || 0) + 1;
          }
          setRoomCountByType(counts);
        } else if (r.roomId) {
          setSelectedRoomTypes([r.roomType || '']);
          setSelectedRoomIds([r.roomId]);
          setRoomCountByType({ [r.roomType || '']: 1 });
        }
      })
      .catch(() => setErrorMessage('Failed to load reservation'))
      .finally(() => setLoading(false));
  }, [id, isEdit, sessionId]);

  // Load available rooms per selected type
  useEffect(() => {
    if (selectedRoomTypes.length === 0) {
      setRoomsByType({});
      return;
    }
    setRoomsLoading(true);
    setRoomsError('');
    const loadRooms = async () => {
      try {
        const result: Record<string, RoomOption[]> = {};
        await Promise.all(
          selectedRoomTypes.map(async (roomType) => {
            let url = `${API_URL}/rooms/available?roomType=${encodeURIComponent(roomType)}`;
            if (reservation.checkIn && reservation.checkOut) {
              url += `&checkIn=${reservation.checkIn}&checkOut=${reservation.checkOut}`;
            }
            const res = await fetch(url);
            const data = await res.json();
            result[roomType] = (data.rooms || []).map((r: any) => ({
              roomId: r.roomId,
              roomNumber: r.roomNumber,
              roomType: r.roomType,
              isAvailable: r.isAvailable,
              ratePerNight: r.ratePerNight != null ? Number(r.ratePerNight) : undefined,
            }));
          })
        );
        setRoomsByType(result);
      } catch {
        setRoomsError('Failed to load available rooms');
      } finally {
        setRoomsLoading(false);
      }
    };
    loadRooms();
  }, [selectedRoomTypes, reservation.checkIn, reservation.checkOut, sessionId]);

  // Auto-apply room counts when rooms load
  useEffect(() => {
    for (const typeName of selectedRoomTypes) {
      const desiredCount = roomCountByType[typeName];
      if (desiredCount != null && desiredCount > 0) {
        applyRoomCount(typeName, desiredCount);
      }
    }
  }, [roomsByType]);

  const toggleRoomType = (typeName: string) => {
    if (selectedRoomTypes.includes(typeName)) {
      setSelectedRoomTypes(prev => prev.filter(t => t !== typeName));
      setRoomCountByType(prev => { const n = { ...prev }; delete n[typeName]; return n; });
      const typeRoomIds = new Set((roomsByType[typeName] || []).map(r => r.roomId));
      setSelectedRoomIds(prev => prev.filter(id => !typeRoomIds.has(id)));
    } else {
      setSelectedRoomTypes(prev => [...prev, typeName]);
      setRoomCountByType(prev => ({ ...prev, [typeName]: 1 }));
    }
  };

  const applyRoomCount = (typeName: string, count: number) => {
    const rooms = roomsByType[typeName] || [];
    const maxCount = Math.max(0, Math.min(count, rooms.length));
    setRoomCountByType(prev => ({ ...prev, [typeName]: maxCount }));
    const otherTypeRoomIds = new Set((roomsByType[typeName] || []).map(r => r.roomId));
    const otherSelected = selectedRoomIds.filter(id => !otherTypeRoomIds.has(id));
    const autoPickedIds = rooms.slice(0, maxCount).map(r => r.roomId);
    setSelectedRoomIds([...otherSelected, ...autoPickedIds]);
  };

  const toggleRoom = (roomId: number, typeName: string) => {
    const isSelected = selectedRoomIds.includes(roomId);
    let newIds: number[];
    if (isSelected) {
      newIds = selectedRoomIds.filter(id => id !== roomId);
    } else {
      newIds = [...selectedRoomIds, roomId];
    }
    setSelectedRoomIds(newIds);
    const typeRooms = roomsByType[typeName] || [];
    const typeSelectedCount = newIds.filter(id => typeRooms.some(r => r.roomId === id)).length;
    setRoomCountByType(prev => ({ ...prev, [typeName]: typeSelectedCount }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setReservation(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      if (selectedRoomTypes.length === 0) throw new Error('Please select at least one room type');
      if (selectedRoomIds.length === 0) throw new Error('Please select at least one room');
      if (!isEdit && !proofFile) throw new Error('Please upload your bank receipt / invoice before confirming your reservation.');

      const url = isEdit ? `${API_URL}/reservations/update/${id}` : `${API_URL}/reservations/add`;
      const method = isEdit ? 'PUT' : 'POST';
      const payload: any = {
        guestName: reservation.guestName,
        contactNumber: reservation.contactNumber,
        address: reservation.address,
        roomType: selectedRoomTypes[0],
        checkIn: reservation.checkIn,
        checkOut: reservation.checkOut,
        // NOTE: For customer bookings, advance is informational only; payment is recorded by staff later.
        advancePayment: null,
        roomIds: selectedRoomIds,
        roomId: selectedRoomIds[0],
      };
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...(sessionId ? { 'Session-Id': sessionId } : {}) },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success === false) throw new Error(data.message || 'Failed to save reservation');
      const saved = data.reservation || data;
      // If this is a new customer reservation and we have a proof file, upload it immediately
      if (!isEdit && proofFile && saved && saved.reservationId && sessionId) {
        const formData = new FormData();
        formData.append('file', proofFile);
        const up = await fetch(`${API_URL}/reservations/${saved.reservationId}/payment-proof`, {
          method: 'POST',
          headers: { 'Session-Id': sessionId },
          body: formData,
        });
        const upData = await up.json();
        if (!up.ok || upData.success === false) {
          throw new Error(upData.message || 'Reservation created, but failed to upload payment proof. Please upload from the bill page.');
        }
      }
      setSuccessMessage(isEdit ? 'Reservation updated!' : 'Reservation created! Your payment receipt has been uploaded. Waiting for resort confirmation.');
      // After creating a new reservation, take customer directly to their bill
      setTimeout(() => {
        if (!isEdit && saved && saved.reservationId) {
          navigate(`/dashboard/billing/${saved.reservationId}`);
        } else {
          navigate('/dashboard/reservations');
        }
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save reservation');
    } finally {
      setLoading(false);
    }
  };

  const selectedCountByType = (typeName: string) =>
    selectedRoomIds.filter(rid => (roomsByType[typeName] || []).some(r => r.roomId === rid)).length;

  const inp = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/60 transition';
  const lbl = 'block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5';

  return (
    <div className="text-slate-900">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{isEdit ? 'Edit Reservation' : 'New Room Reservation'}</h2>
          <p className="text-xs text-slate-500 mt-1">Dashboard › Reservations › {isEdit ? 'Edit' : 'Book Now'}</p>
        </div>
        <button type="button" onClick={() => navigate('/dashboard/reservations')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition">
          ← Back
        </button>
      </div>

      {errorMessage && <div className="mb-4 rounded-lg bg-primary/5 border border-primary/20 p-3 text-sm text-primary"><i className="fa-solid fa-triangle-exclamation mr-1"></i> {errorMessage}</div>}
      {successMessage && <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700"><i className="fa-solid fa-circle-check mr-1"></i> {successMessage}</div>}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-sm">Loading...</div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            {/* ── Left: Form ── */}
            <div className="xl:col-span-2 space-y-6">

              {/* Guest Details */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-user text-xs"></i> Guest Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={lbl}>Full Name *</label>
                    <input type="text" name="guestName" required value={reservation.guestName} onChange={handleChange} className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Contact Number *</label>
                    <input type="tel" name="contactNumber" required value={reservation.contactNumber} onChange={handleChange} className={inp} />
                  </div>
                  <div className="md:col-span-2">
                    <label className={lbl}>Address *</label>
                    <textarea name="address" required rows={2} value={reservation.address} onChange={handleChange} className={inp} />
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-calendar-days text-xs"></i> Stay Dates
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={lbl}>Check-in Date *</label>
                    <input type="date" name="checkIn" required value={reservation.checkIn} min={today} onChange={handleChange} className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Check-out Date *</label>
                    <input type="date" name="checkOut" required value={reservation.checkOut} min={reservation.checkIn || today} onChange={handleChange} className={inp} />
                  </div>
                </div>
                {nightsCount > 0 && (
                  <p className="mt-3 text-xs text-slate-500">
                    <i className="fa-solid fa-moon mr-1"></i> {nightsCount} night{nightsCount !== 1 ? 's' : ''} selected
                  </p>
                )}
              </div>

              {/* Room Type Selection */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-bed text-xs"></i> Select Room Types
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {roomTypeConfigs.map(t => {
                    const isSelected = selectedRoomTypes.includes(t.typeName);
                    const availCount = (roomsByType[t.typeName] || []).length;
                    const desiredCount = roomCountByType[t.typeName] || 0;
                    const actualSelected = selectedCountByType(t.typeName);
                    return (
                      <div key={t.id}
                        className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                          isSelected ? 'border-primary bg-primary/5 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                        }`}>
                        <div className="flex items-start gap-2 mb-2">
                          <input type="checkbox" checked={isSelected} onChange={() => toggleRoomType(t.typeName)}
                            className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer" />
                          <div className="flex-1">
                            <p className="font-bold text-sm text-slate-900">{t.typeName}</p>
                            <p className="text-primary font-semibold text-xs">LKR {Number(t.ratePerNight).toLocaleString()} / night</p>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 mb-1">
                          <i className="fa-solid fa-users mr-1"></i> Max {t.maxOccupancy} guest{t.maxOccupancy !== 1 ? 's' : ''}
                        </p>
                        {t.description && <p className="text-[10px] text-slate-400 mb-2 line-clamp-2">{t.description}</p>}
                        {isSelected && (
                          <div className="mt-2 pt-2 border-t border-slate-200">
                            <label className="flex items-center gap-2">
                              <span className="text-[11px] text-slate-500 font-semibold whitespace-nowrap">How many rooms?</span>
                              <input type="number" min={0} max={availCount} value={desiredCount}
                                onClick={e => e.stopPropagation()}
                                onChange={e => { e.stopPropagation(); applyRoomCount(t.typeName, Math.max(0, Math.min(Number(e.target.value), availCount))); }}
                                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-center text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/60" />
                              <span className="text-[10px] text-slate-400">/ {availCount} available</span>
                            </label>
                            {actualSelected > 0 && (
                              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                                <i className="fa-solid fa-bed text-[9px]"></i> {actualSelected} room{actualSelected !== 1 ? 's' : ''} assigned
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {selectedRoomTypes.length === 0 && (
                  <p className="mt-3 text-xs text-amber-600"><i className="fa-solid fa-triangle-exclamation mr-1"></i> Please select at least one room type</p>
                )}
              </div>

              {/* Available Rooms per Type */}
              {selectedRoomTypes.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                    <i className="fa-solid fa-door-open text-xs"></i> Select Rooms
                    {selectedRoomIds.length > 0 && (
                      <span className="ml-auto text-xs font-semibold bg-primary/10 text-primary rounded-full px-2.5 py-0.5">
                        {selectedRoomIds.length} selected
                      </span>
                    )}
                  </h3>

                  {roomsLoading && (
                    <div className="text-center py-6 text-slate-400 text-sm">
                      <i className="fa-solid fa-spinner fa-spin mr-2"></i> Loading available rooms...
                    </div>
                  )}
                  {roomsError && <p className="text-sm text-primary mb-3">{roomsError}</p>}

                  {!roomsLoading && selectedRoomTypes.map(typeName => {
                    const rooms = roomsByType[typeName] || [];
                    const cfg = roomTypeConfigs.find(t => t.typeName === typeName);
                    const count = selectedCountByType(typeName);
                    return (
                      <div key={typeName} className="mb-5 last:mb-0">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{typeName}</span>
                            <span className="text-[11px] text-slate-500">LKR {cfg ? Number(cfg.ratePerNight).toLocaleString() : '—'} / night</span>
                          </div>
                          <span className="text-[11px] text-slate-500">{count} of {rooms.length} selected</span>
                        </div>
                        {rooms.length === 0 ? (
                          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
                            <i className="fa-solid fa-circle-xmark mr-1 text-slate-400"></i>
                            No available rooms for <strong>{typeName}</strong>{reservation.checkIn && reservation.checkOut ? ' on selected dates' : ''}
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                            {rooms.map(room => {
                              const isRoomSelected = selectedRoomIds.includes(room.roomId);
                              return (
                                <button type="button" key={room.roomId} onClick={() => toggleRoom(room.roomId, typeName)}
                                  className={`relative rounded-lg border-2 p-3 text-center transition-all ${
                                    isRoomSelected ? 'border-primary bg-primary/5 shadow' : 'border-slate-200 bg-white hover:border-slate-300'
                                  }`}>
                                  {isRoomSelected && (
                                    <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                                      <i className="fa-solid fa-check text-white text-[8px]"></i>
                                    </span>
                                  )}
                                  <i className={`fa-solid fa-bed text-lg mb-1 ${isRoomSelected ? 'text-primary' : 'text-slate-400'}`}></i>
                                  <p className="font-bold text-sm text-slate-900">{room.roomNumber || `#${room.roomId}`}</p>
                                  <p className="text-[10px] text-slate-500 mt-0.5">LKR {(room.ratePerNight ?? 0).toLocaleString()}</p>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {!roomsLoading && selectedRoomIds.length === 0 && allAvailableRooms.length > 0 && (
                    <p className="mt-3 text-xs text-amber-600">
                      <i className="fa-solid fa-triangle-exclamation mr-1"></i> Click on rooms above to select them
                    </p>
                  )}
                </div>
              )}

              {/* Payment */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-credit-card text-xs"></i> Payment
                </h3>
                <div className="flex gap-3 mb-4">
                  <button type="button" onClick={() => setPaymentType('full')}
                    className={`flex-1 rounded-lg border px-4 py-3 text-sm font-semibold transition ${paymentType === 'full' ? 'bg-primary text-white border-primary shadow' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}>
                    <i className="fa-solid fa-money-bill-wave mr-1.5"></i> Full Payment
                  </button>
                  <button type="button"
                    onClick={() => { setPaymentType('advance'); if (advanceAmount === 0 && estimatedCost > 0) setAdvanceAmount(Math.round(estimatedCost * 0.3)); }}
                    className={`flex-1 rounded-lg border px-4 py-3 text-sm font-semibold transition ${paymentType === 'advance' ? 'bg-primary text-white border-primary shadow' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}>
                    <i className="fa-solid fa-building-columns mr-1.5"></i> Advance Payment
                  </button>
                </div>
                {paymentType === 'full' && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700">
                    <i className="fa-solid fa-circle-check mr-1"></i> Full payment of <strong>LKR {estimatedCost > 0 ? estimatedCost.toLocaleString(undefined, {minimumFractionDigits:2}) : '—'}</strong> due at check-in.
                  </div>
                )}
                {paymentType === 'advance' && (
                  <div className="space-y-3">
                    <div>
                      <label className={lbl}>Advance Amount (LKR)</label>
                      <input type="number" min={1} max={estimatedCost || undefined}
                        value={advanceAmount}
                        onChange={e => setAdvanceAmount(Math.min(Number(e.target.value), estimatedCost || Infinity))}
                        className={inp} placeholder="Enter advance amount" />
                    </div>
                    {estimatedCost > 0 && advanceAmount > 0 && (
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm space-y-1">
                        <div className="flex justify-between text-amber-800">
                          <span>Advance Paid Now</span>
                          <strong>LKR {advanceAmount.toLocaleString(undefined, {minimumFractionDigits:2})}</strong>
                        </div>
                        <div className="flex justify-between text-amber-700 border-t border-amber-200 pt-1">
                          <span>Balance Due at Check-in</span>
                          <strong>LKR {(estimatedCost - advanceAmount).toLocaleString(undefined, {minimumFractionDigits:2})}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Resort Bank Details (for advance transfer) */}
              {!isEdit && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <i className="fa-solid fa-building-columns text-xs"></i> Resort Bank Account Details
                  </h3>
                  <p className="text-xs text-slate-600 mb-3">
                    Please transfer your advance payment to the following account before uploading your receipt.
                  </p>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-1">
                    <p><strong>Account Name:</strong> Ocean View Resort</p>
                    <p><strong>Bank:</strong> Bank of Ceylon</p>
                    <p><strong>Branch:</strong> Colombo Main</p>
                    <p><strong>Account No:</strong> 1234567890</p>
                    <p><strong>SWIFT Code:</strong> BCEYLKLX</p>
                  </div>
                </div>
              )}

              {/* Upload Payment Receipt (required for new bookings) */}
              {!isEdit && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <i className="fa-solid fa-file-invoice-dollar text-xs"></i> Upload Bank Receipt (Required)
                  </h3>
                  <p className="text-xs text-slate-600 mb-3">
                    After transferring the advance to the resort bank account, please upload a clear photo or PDF of your payment receipt.
                    Your booking will remain <span className="font-semibold text-amber-700">PENDING</span> until the resort confirms the payment.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={e => setProofFile(e.target.files?.[0] || null)}
                      className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                    />
                    <span className="text-[11px] text-slate-500">
                      Accepted formats: images (JPG, PNG) or PDF.
                    </span>
                  </div>
                  {!proofFile && (
                    <p className="mt-2 text-[11px] text-amber-600">
                      <i className="fa-solid fa-triangle-exclamation mr-1"></i>
                      Uploading your receipt is mandatory to submit this reservation.
                    </p>
                  )}
                </div>
              )}

              {/* Submit */}
              <div className="flex items-center justify-between">
                <button type="button" onClick={() => navigate('/dashboard/reservations')}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
                  ← Back
                </button>
                <button type="submit" disabled={loading}
                  className="inline-flex justify-center items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition shadow-lg">
                  {loading ? (
                    <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</>
                  ) : isEdit ? (
                    <><i className="fa-solid fa-floppy-disk"></i> Update Reservation</>
                  ) : (
                    <><i className="fa-solid fa-circle-check"></i> Confirm Reservation</>
                  )}
                </button>
              </div>
            </div>

            {/* ── Right: Summary ── */}
            <div className="space-y-5">

              {/* Booking Summary */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-widest mb-4">
                  <i className="fa-solid fa-receipt mr-1.5 text-primary"></i> Booking Summary
                </h3>
                {selectedRoomIds.length === 0 ? (
                  <p className="text-xs text-slate-500">No rooms selected yet.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedRoomTypes.filter(t => selectedCountByType(t) > 0).map(typeName => {
                      const rooms = (roomsByType[typeName] || []).filter(r => selectedRoomIds.includes(r.roomId));
                      const typeRate = rooms.reduce((s, r) => s + (r.ratePerNight ?? 0), 0);
                      return (
                        <div key={typeName} className="rounded-lg border border-slate-200 p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-slate-700 uppercase">{typeName}</span>
                            <span className="text-[11px] bg-primary/10 text-primary font-bold rounded-full px-2 py-0.5">
                              {rooms.length} room{rooms.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <div className="space-y-1">
                            {rooms.map(r => (
                              <div key={r.roomId} className="flex items-center justify-between text-xs">
                                <span className="text-slate-600">
                                  <i className="fa-solid fa-bed mr-1 text-slate-400 text-[10px]"></i>
                                  {r.roomNumber || `#${r.roomId}`}
                                </span>
                                <span className="text-slate-700 font-medium">LKR {(r.ratePerNight ?? 0).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-slate-200 mt-2 pt-1.5 flex justify-between text-xs">
                            <span className="text-slate-500">Subtotal / night</span>
                            <span className="font-semibold text-slate-900">LKR {typeRate.toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Cost Estimate */}
              {nightsCount > 0 && totalRatePerNight > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-widest mb-4">
                    <i className="fa-solid fa-calculator mr-1.5 text-primary"></i> Cost Estimate
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-slate-500">
                      <span>Nights</span><span className="text-slate-900 font-medium">{nightsCount}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Rooms</span><span className="text-slate-900 font-medium">{selectedRoomIds.length}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>All Rooms / Night</span><span className="text-slate-900 font-medium">LKR {totalRatePerNight.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal</span><span className="text-slate-900 font-medium">LKR {(nightsCount * totalRatePerNight).toLocaleString(undefined, {minimumFractionDigits:2})}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Tax (10%)</span><span className="text-slate-900 font-medium">LKR {(nightsCount * totalRatePerNight * 0.1).toLocaleString(undefined, {minimumFractionDigits:2})}</span>
                    </div>
                    <div className="border-t border-slate-200 pt-2 flex justify-between">
                      <span className="font-semibold text-slate-900">Estimated Total</span>
                      <span className="font-bold text-primary text-base">LKR {estimatedCost.toLocaleString(undefined, {minimumFractionDigits:2})}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* How to Book */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-xs text-slate-500 space-y-2 shadow-sm">
                <p className="font-semibold text-slate-700 text-sm flex items-center gap-1.5">
                  <i className="fa-solid fa-circle-info text-primary"></i> How to Book
                </p>
                <ol className="list-decimal ml-4 space-y-1 leading-relaxed">
                  <li>Fill in your guest details.</li>
                  <li>Select check-in and check-out dates.</li>
                  <li>Choose room types and set the number of rooms needed.</li>
                  <li>Review the selected rooms and cost estimate.</li>
                  <li>Select payment option and click <strong className="text-slate-700">Confirm Reservation</strong>.</li>
                </ol>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
