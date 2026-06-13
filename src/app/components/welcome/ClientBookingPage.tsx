import { useState, useMemo } from 'react';
import { ArrowLeft, BedDouble, Star, Check, Calendar, Users, ChevronRight, Shield, CreditCard, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useDB } from '../../context/DatabaseContext';
import { toast } from 'sonner';

type RoomType = 'standard' | 'deluxe' | 'executive' | 'vip' | 'family' | 'suite' | 'presidential';

const TYPE_IMAGES: Record<RoomType | string, string> = {
  standard: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=400&fit=crop',
  deluxe: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&h=400&fit=crop',
  executive: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&h=400&fit=crop',
  vip: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600&h=400&fit=crop',
  family: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=400&fit=crop',
  suite: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600&h=400&fit=crop',
  presidential: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&h=400&fit=crop',
};

type Step = 'search' | 'select' | 'details' | 'confirm' | 'success';

export function ClientBookingPage() {
  const { navigate } = useApp();
  const { rooms, setClientBookings, addAuditEntry } = useDB();

  const [step, setStep] = useState<Step>('search');
  const [search, setSearch] = useState({ checkIn: '', checkOut: '', adults: 1, children: 0, type: 'all' });
  const [selectedRoom, setSelectedRoom] = useState<typeof rooms[0] | null>(null);
  const [guestDetails, setGuestDetails] = useState({ name: '', email: '', phone: '', nationality: '', id_type: 'passport', id_number: '', special_requests: '' });
  const [payMethod, setPayMethod] = useState('card');
  const [successRef] = useState(`BK-WEB-${Date.now().toString().slice(-6)}`);

  const nights = useMemo(() => {
    if (!search.checkIn || !search.checkOut) return 0;
    return Math.max(0, Math.ceil((new Date(search.checkOut).getTime() - new Date(search.checkIn).getTime()) / 86400000));
  }, [search.checkIn, search.checkOut]);

  const availableRooms = useMemo(() => {
    return rooms.filter(r => r.status === 'vacant' && (search.type === 'all' || r.type === search.type));
  }, [rooms, search.type]);

  const totalAmount = selectedRoom ? selectedRoom.price * Math.max(nights, 1) : 0;

  const handleConfirmBooking = () => {
    if (!selectedRoom) return;
    const booking = {
      id: `cb-${Date.now()}`,
      guest_name: guestDetails.name,
      email: guestDetails.email,
      phone: guestDetails.phone,
      id_type: guestDetails.id_type,
      id_number: guestDetails.id_number,
      nationality: guestDetails.nationality,
      room_id: selectedRoom.id,
      room_number: selectedRoom.number,
      room_type: selectedRoom.type,
      check_in: search.checkIn,
      check_out: search.checkOut,
      nights: Math.max(nights, 1),
      amount: totalAmount,
      adults: search.adults,
      children: search.children,
      special_requests: guestDetails.special_requests,
      status: 'pending' as const,
      payment_status: 'pending',
      created_at: new Date().toISOString(),
    };
    setClientBookings(prev => [booking, ...prev]);
    addAuditEntry({ user: guestDetails.name, user_id: 'client', role: 'client', action: 'CLIENT_BOOKING_CREATED', module: 'ClientBooking', target: `Room ${selectedRoom.number} — ${guestDetails.name}`, new_value: `${search.checkIn} → ${search.checkOut}` });
    setStep('success');
    toast.success('Booking submitted! Confirmation sent to your email.');
  };

  return (
    <div className="min-h-screen bg-[#080D14] text-[#E8E0CC]" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <header className="sticky top-0 bg-[#060C14]/95 backdrop-blur-md border-b border-[#C5A84A]/10 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('welcome')} className="flex items-center gap-2 text-[#A8A090] hover:text-[#C5A84A] transition-colors text-xs">
              <ArrowLeft size={14} /> Back to Website
            </button>
            <div className="h-4 w-px bg-[#C5A84A]/20" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#C5A84A] flex items-center justify-center">
                <span className="text-[#060C14] text-xs" style={{ fontFamily: "'Playfair Display', serif" }}>GL</span>
              </div>
              <span className="text-[#E8E0CC] text-sm hidden sm:block" style={{ fontFamily: "'Playfair Display', serif" }}>Room Booking</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#52B788]">
            <Shield size={12} /> <span className="hidden sm:block">Secure Booking</span>
          </div>
        </div>
      </header>

      {/* Step indicator */}
      <div className="max-w-5xl mx-auto px-6 py-6">
        <div className="flex items-center gap-2 mb-8">
          {(['search', 'select', 'details', 'confirm'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                step === s ? 'bg-[#C5A84A] text-[#060C14]' :
                ['search', 'select', 'details', 'confirm', 'success'].indexOf(step) > i ? 'bg-[#C5A84A]/30 text-[#C5A84A]' :
                'border border-[#C5A84A]/20 text-[#6B6555]'
              }`}>{i + 1}</div>
              <span className={`text-xs capitalize hidden sm:block ${step === s ? 'text-[#C5A84A]' : 'text-[#6B6555]'}`}>{s}</span>
              {i < 3 && <ChevronRight size={12} className="text-[#3A3530]" />}
            </div>
          ))}
        </div>

        {/* ── Step 1: Search ── */}
        {step === 'search' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-3xl text-[#E8E0CC] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Find Your Perfect Room</h1>
              <p className="text-[#A8A090] text-sm">Select your dates and preferences to see available rooms</p>
            </div>

            <div className="bg-[#0F1923] border border-[#C5A84A]/15 rounded-lg p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Check-In Date</label>
                  <input type="date" required value={search.checkIn} min={new Date().toISOString().split('T')[0]}
                    onChange={e => setSearch(p => ({ ...p, checkIn: e.target.value }))}
                    className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded" />
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Check-Out Date</label>
                  <input type="date" required value={search.checkOut} min={search.checkIn || new Date().toISOString().split('T')[0]}
                    onChange={e => setSearch(p => ({ ...p, checkOut: e.target.value }))}
                    className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded" />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Adults</label>
                  <select value={search.adults} onChange={e => setSearch(p => ({ ...p, adults: +e.target.value }))}
                    className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none rounded">
                    {[1,2,3,4].map(n => <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Children</label>
                  <select value={search.children} onChange={e => setSearch(p => ({ ...p, children: +e.target.value }))}
                    className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none rounded">
                    {[0,1,2,3].map(n => <option key={n} value={n}>{n} Child{n !== 1 ? 'ren' : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Room Type</label>
                  <select value={search.type} onChange={e => setSearch(p => ({ ...p, type: e.target.value }))}
                    className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none rounded">
                    <option value="all">Any Type</option>
                    {['standard', 'deluxe', 'executive', 'vip', 'family', 'suite', 'presidential'].map(t => (
                      <option key={t} value={t} className="capitalize">{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!search.checkIn || !search.checkOut) { toast.error('Please select check-in and check-out dates'); return; }
                  if (nights < 1) { toast.error('Check-out must be after check-in'); return; }
                  setStep('select');
                }}
                className="w-full py-4 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors rounded flex items-center justify-center gap-2"
              >
                <BedDouble size={16} /> Search Available Rooms
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Select Room ── */}
        {step === 'select' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[#E8E0CC] text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>Available Rooms</h2>
                <p className="text-[#A8A090] text-sm">{search.checkIn} → {search.checkOut} · {nights} night{nights !== 1 ? 's' : ''} · {search.adults} adult{search.adults > 1 ? 's' : ''}</p>
              </div>
              <button onClick={() => setStep('search')} className="text-xs text-[#A8A090] hover:text-[#C5A84A] transition-colors flex items-center gap-1"><ArrowLeft size={12} />Modify</button>
            </div>

            {availableRooms.length === 0 ? (
              <div className="text-center py-16 text-[#A8A090]">
                <BedDouble size={40} className="mx-auto mb-3 opacity-30" />
                <p>No rooms available for your selection. Please try different dates or room type.</p>
                <button onClick={() => setStep('search')} className="mt-4 px-6 py-2.5 border border-[#C5A84A]/40 text-[#C5A84A] text-xs uppercase tracking-widest hover:bg-[#C5A84A]/10 transition-colors rounded">Modify Search</button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {availableRooms.map(room => (
                  <div key={room.id}
                    onClick={() => { setSelectedRoom(room); setStep('details'); }}
                    className="bg-[#0F1923] border border-[#C5A84A]/15 rounded-lg overflow-hidden cursor-pointer hover:border-[#C5A84A]/50 transition-all group"
                  >
                    <div className="relative h-48">
                      <img src={TYPE_IMAGES[room.type] || TYPE_IMAGES.standard} alt={room.type} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1923]/90 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-[#E8E0CC] text-sm capitalize" style={{ fontFamily: "'Playfair Display', serif" }}>{room.type} Room</p>
                        <p className="text-[#C5A84A] text-xs">Room {room.number} · Floor {room.floor}</p>
                      </div>
                      <div className="absolute top-3 right-3 bg-[#C5A84A] text-[#060C14] text-xs px-2 py-1 rounded">
                        ${room.price}/night
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-[#A8A090] text-xs mb-3">{room.description}</p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {room.amenities.slice(0, 4).map(a => (
                          <span key={a} className="text-[10px] text-[#C5A84A]/70 border border-[#C5A84A]/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <Check size={8} /> {a}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[#C5A84A] text-lg">${room.price * Math.max(nights, 1)}</p>
                          <p className="text-[#6B6555] text-xs">for {Math.max(nights, 1)} night{nights !== 1 ? 's' : ''}</p>
                        </div>
                        <span className="px-4 py-2 bg-[#C5A84A] text-[#060C14] text-xs uppercase tracking-wider rounded group-hover:bg-[#D4B860] transition-colors">
                          Select
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Step 3: Guest Details ── */}
        {step === 'details' && selectedRoom && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[#E8E0CC] text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>Your Details</h2>
                <button onClick={() => setStep('select')} className="text-xs text-[#A8A090] hover:text-[#C5A84A] flex items-center gap-1"><ArrowLeft size={12} />Change Room</button>
              </div>

              <div className="bg-[#0F1923] border border-[#C5A84A]/15 rounded-lg p-5 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Full Name *</label>
                    <input required value={guestDetails.name} onChange={e => setGuestDetails(p => ({ ...p, name: e.target.value }))}
                      className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded placeholder:text-[#3A3530]"
                      placeholder="John Smith" />
                  </div>
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Email Address *</label>
                    <input required type="email" value={guestDetails.email} onChange={e => setGuestDetails(p => ({ ...p, email: e.target.value }))}
                      className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded placeholder:text-[#3A3530]"
                      placeholder="john@example.com" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Phone *</label>
                    <input required value={guestDetails.phone} onChange={e => setGuestDetails(p => ({ ...p, phone: e.target.value }))}
                      className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded placeholder:text-[#3A3530]"
                      placeholder="+255 700 000 000" />
                  </div>
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Nationality *</label>
                    <input required value={guestDetails.nationality} onChange={e => setGuestDetails(p => ({ ...p, nationality: e.target.value }))}
                      className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded placeholder:text-[#3A3530]"
                      placeholder="Tanzanian" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">ID Type *</label>
                    <select value={guestDetails.id_type} onChange={e => setGuestDetails(p => ({ ...p, id_type: e.target.value }))}
                      className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none rounded">
                      <option value="passport">Passport</option>
                      <option value="national_id">National ID</option>
                      <option value="driving_license">Driving License</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">ID Number *</label>
                    <input required value={guestDetails.id_number} onChange={e => setGuestDetails(p => ({ ...p, id_number: e.target.value }))}
                      className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded placeholder:text-[#3A3530]"
                      placeholder="AB 123456" />
                  </div>
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Special Requests (optional)</label>
                  <textarea rows={3} value={guestDetails.special_requests} onChange={e => setGuestDetails(p => ({ ...p, special_requests: e.target.value }))}
                    className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors rounded resize-none placeholder:text-[#3A3530]"
                    placeholder="e.g. non-smoking room, high floor, early check-in..." />
                </div>
              </div>

              <button
                onClick={() => {
                  if (!guestDetails.name || !guestDetails.email || !guestDetails.phone || !guestDetails.id_number) {
                    toast.error('Please fill in all required fields'); return;
                  }
                  setStep('confirm');
                }}
                className="w-full py-4 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors rounded"
              >
                Continue to Confirmation
              </button>
            </div>

            {/* Booking summary sidebar */}
            <div className="bg-[#0F1923] border border-[#C5A84A]/15 rounded-lg p-5 h-fit space-y-4 sticky top-24">
              <h3 className="text-[#E8E0CC] text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Booking Summary</h3>
              <img src={TYPE_IMAGES[selectedRoom.type]} alt={selectedRoom.type} className="w-full h-28 object-cover rounded" />
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-[#6B6555]">Room</span><span className="text-[#E8E0CC] capitalize">{selectedRoom.type} #{selectedRoom.number}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6555]">Check-in</span><span className="text-[#E8E0CC]">{search.checkIn}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6555]">Check-out</span><span className="text-[#E8E0CC]">{search.checkOut}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6555]">Nights</span><span className="text-[#E8E0CC]">{Math.max(nights, 1)}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6555]">Guests</span><span className="text-[#E8E0CC]">{search.adults + search.children}</span></div>
                <div className="flex justify-between border-t border-[#C5A84A]/15 pt-2">
                  <span className="text-[#6B6555]">Rate</span><span className="text-[#C5A84A]">${selectedRoom.price}/night</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#E8E0CC]">Total</span>
                  <span className="text-[#C5A84A] text-base">${totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 4: Confirm & Pay ── */}
        {step === 'confirm' && selectedRoom && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-[#E8E0CC] text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>Confirm & Pay</h2>

              {/* Guest details review */}
              <div className="bg-[#0F1923] border border-[#C5A84A]/15 rounded-lg p-5">
                <h3 className="text-[#C5A84A] text-xs uppercase tracking-wider mb-3">Guest Information</h3>
                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  <div><span className="text-[#6B6555]">Name: </span><span className="text-[#E8E0CC]">{guestDetails.name}</span></div>
                  <div><span className="text-[#6B6555]">Email: </span><span className="text-[#E8E0CC]">{guestDetails.email}</span></div>
                  <div><span className="text-[#6B6555]">Phone: </span><span className="text-[#E8E0CC]">{guestDetails.phone}</span></div>
                  <div><span className="text-[#6B6555]">Nationality: </span><span className="text-[#E8E0CC]">{guestDetails.nationality}</span></div>
                  <div><span className="text-[#6B6555]">{guestDetails.id_type}: </span><span className="text-[#E8E0CC]">{guestDetails.id_number}</span></div>
                </div>
                {guestDetails.special_requests && (
                  <p className="text-[#6B6555] text-xs mt-2">Requests: <span className="text-[#A8A090]">{guestDetails.special_requests}</span></p>
                )}
                <button onClick={() => setStep('details')} className="text-xs text-[#C5A84A] hover:underline mt-2">Edit details</button>
              </div>

              {/* Payment method */}
              <div className="bg-[#0F1923] border border-[#C5A84A]/15 rounded-lg p-5">
                <h3 className="text-[#C5A84A] text-xs uppercase tracking-wider mb-3">Payment Method</h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'card', label: 'Credit Card' },
                    { key: 'mobile_money', label: 'Mobile Money' },
                    { key: 'pay_on_arrival', label: 'Pay on Arrival' },
                  ].map(m => (
                    <button key={m.key} onClick={() => setPayMethod(m.key)}
                      className={`py-3 border rounded text-xs transition-colors ${payMethod === m.key ? 'border-[#C5A84A] bg-[#C5A84A]/10 text-[#C5A84A]' : 'border-[#C5A84A]/20 text-[#A8A090] hover:border-[#C5A84A]/40'}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                {payMethod === 'card' && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[#52B788]"><Shield size={12} /> Secure SSL encrypted payment</div>
                    <input className="w-full bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none rounded placeholder:text-[#3A3530]" placeholder="Card Number (demo — no actual payment)" readOnly />
                  </div>
                )}
                {payMethod === 'mobile_money' && (
                  <div className="mt-4 p-3 bg-[#080D14] border border-[#C5A84A]/20 rounded text-xs text-[#A8A090]">
                    You will receive M-Pesa/Airtel Money payment instructions via SMS after booking confirmation.
                  </div>
                )}
                {payMethod === 'pay_on_arrival' && (
                  <div className="mt-4 p-3 bg-[#080D14] border border-[#C5A84A]/20 rounded text-xs text-[#A8A090]">
                    Your room will be held for 24 hours. Payment collected at check-in. A credit card guarantee may be required.
                  </div>
                )}
              </div>

              <div className="bg-[#0F1923] border border-yellow-500/20 rounded-lg p-4 text-xs text-[#A8A090] leading-relaxed">
                By completing this booking you agree to our cancellation policy: Free cancellation up to 48 hours before check-in. 50% charge for cancellations within 48 hours. No-shows charged in full.
              </div>

              <button onClick={handleConfirmBooking}
                className="w-full py-4 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors rounded flex items-center justify-center gap-2">
                <CreditCard size={16} /> Confirm Booking — ${totalAmount.toLocaleString()}
              </button>
            </div>

            {/* Summary sidebar */}
            <div className="bg-[#0F1923] border border-[#C5A84A]/15 rounded-lg p-5 h-fit space-y-3 sticky top-24">
              <h3 className="text-[#E8E0CC] text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Booking Summary</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-[#6B6555]">Room</span><span className="text-[#E8E0CC] capitalize">{selectedRoom.type} #{selectedRoom.number}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6555]">Dates</span><span className="text-[#E8E0CC]">{search.checkIn} → {search.checkOut}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6555]">Nights</span><span className="text-[#E8E0CC]">{Math.max(nights, 1)}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6555]">Rate</span><span className="text-[#C5A84A]">${selectedRoom.price}/night</span></div>
                <div className="h-px bg-[#C5A84A]/15" />
                <div className="flex justify-between text-sm"><span className="text-[#E8E0CC]">Total</span><span className="text-[#C5A84A]">${totalAmount.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 5: Success ── */}
        {step === 'success' && (
          <div className="max-w-xl mx-auto text-center py-12 space-y-6">
            <div className="w-20 h-20 rounded-full bg-[#C5A84A]/20 border-2 border-[#C5A84A]/40 flex items-center justify-center mx-auto">
              <Check size={36} className="text-[#C5A84A]" />
            </div>
            <div>
              <h1 className="text-3xl text-[#E8E0CC] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Booking Confirmed!</h1>
              <p className="text-[#A8A090] text-sm">Thank you, {guestDetails.name}. Your booking is under review.</p>
            </div>
            <div className="bg-[#0F1923] border border-[#C5A84A]/20 rounded-lg p-6 text-left space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[#6B6555]">Reference</span><span className="text-[#C5A84A]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{successRef}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6555]">Room</span><span className="text-[#E8E0CC] capitalize">{selectedRoom?.type} #{selectedRoom?.number}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6555]">Check-in</span><span className="text-[#E8E0CC]">{search.checkIn}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6555]">Check-out</span><span className="text-[#E8E0CC]">{search.checkOut}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6555]">Total</span><span className="text-[#C5A84A]">${totalAmount.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6555]">Status</span><span className="text-yellow-500">Pending Confirmation</span></div>
            </div>
            <p className="text-[#A8A090] text-sm">A confirmation details have been logged. Our reception team will contact you at <span className="text-[#C5A84A]">{guestDetails.email}</span> to confirm your stay.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('welcome')} className="px-6 py-3 border border-[#C5A84A]/40 text-[#C5A84A] text-xs uppercase tracking-widest hover:bg-[#C5A84A]/10 transition-colors rounded">Back to Home</button>
              <button onClick={() => { setStep('search'); setSelectedRoom(null); setGuestDetails({ name: '', email: '', phone: '', nationality: '', id_type: 'passport', id_number: '', special_requests: '' }); setSearch({ checkIn: '', checkOut: '', adults: 1, children: 0, type: 'all' }); }}
                className="px-6 py-3 bg-[#C5A84A] text-[#060C14] text-xs uppercase tracking-widest hover:bg-[#D4B860] transition-colors rounded">
                Book Another Room
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
