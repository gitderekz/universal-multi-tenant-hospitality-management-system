import { useState } from 'react';
import { Trophy, Plus, Users, Calendar, QrCode, Printer } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

export function Stadium() {
  const { user } = useApp();
  const { stadiumVenues, setStadiumVenues, stadiumEvents, setStadiumEvents, addAuditEntry } = useDB();

  const [tab, setTab] = useState<'venues' | 'events' | 'new'>('venues');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState({ venue_id: '', event_name: '', event_type: 'Sports', organizer: '', date: '', start_time: '14:00', end_time: '20:00', ticket_price: 10 });

  const statusColor: Record<string, string> = { vacant: '#52B788', scheduled: '#4A8FD4', event_ongoing: '#C5A84A' };

  const handleNewEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const venue = stadiumVenues.find(v => v.id === newEvent.venue_id);
    if (!venue) return;
    const ev = {
      id: `se-${Date.now()}`, venue_id: venue.id, venue_name: venue.name,
      event_name: newEvent.event_name, event_type: newEvent.event_type,
      organizer: newEvent.organizer, date: newEvent.date,
      start_time: newEvent.start_time, end_time: newEvent.end_time,
      capacity: venue.capacity, tickets_sold: 0,
      ticket_price: newEvent.ticket_price, status: 'scheduled', created_by: user?.id,
    };
    setStadiumEvents(prev => [ev, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'STADIUM_EVENT_CREATED', module: 'Stadium', target: `${venue.name} — ${newEvent.event_name}`, new_value: `${newEvent.date} · $${newEvent.ticket_price}/ticket` });
    toast.success(`Event "${newEvent.event_name}" scheduled`);
    setTab('events');
  };

  const sellTicket = (eventId: string) => {
    const ev = stadiumEvents.find(e => e.id === eventId);
    if (!ev) return;
    if (ev.tickets_sold >= ev.capacity) { toast.error('Event is sold out'); return; }
    setStadiumEvents(prev => prev.map(e => e.id === eventId ? { ...e, tickets_sold: e.tickets_sold + 1 } : e));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'TICKET_SOLD', module: 'Stadium', target: ev.event_name, new_value: `Ticket sold — Total: ${ev.tickets_sold + 1}/${ev.capacity}` });
    toast.success(`Ticket sold for ${ev.event_name} — $${ev.ticket_price}`);
  };

  const printCoupons = (eventId: string) => {
    const ev = stadiumEvents.find(e => e.id === eventId);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'COUPONS_PRINTED', module: 'Stadium', target: ev?.event_name || '' });
    toast.success(`Entry coupons printed for "${ev?.event_name}"`);
  };

  const deleteEvent = (id: string) => {
    setStadiumEvents(prev => prev.filter(e => e.id !== id));
    toast.success('Event removed');
    setDeleteId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Stadium Management</h1>
          <p className="text-muted-foreground text-sm">Manage events, ticket sales, and venue bookings</p>
        </div>
        <button onClick={() => setTab('new')} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Schedule Event
        </button>
      </div>

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['venues', 'events', 'new'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t === 'new' ? '+ New Event' : t}
          </button>
        ))}
      </div>

      {tab === 'venues' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {stadiumVenues.map(venue => (
            <div key={venue.id} className="bg-card border border-border rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy size={18} className="text-primary" />
                  <h3 className="text-foreground text-sm">{venue.name}</h3>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColor[venue.status], backgroundColor: `${statusColor[venue.status]}20` }}>{venue.status.replace('_', ' ')}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div><p className="text-muted-foreground">Capacity</p><p className="text-foreground">{venue.capacity.toLocaleString()}</p></div>
                <div><p className="text-muted-foreground">Event Fee</p><p className="text-primary">${venue.price_per_event.toLocaleString()}</p></div>
              </div>
              <div className="flex flex-wrap gap-1">
                {venue.features.map(f => <span key={f} className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded">{f}</span>)}
              </div>
              <button onClick={() => { setNewEvent(p => ({ ...p, venue_id: venue.id })); setTab('new'); }}
                className="w-full py-2 bg-primary/10 border border-primary/30 text-primary rounded text-xs hover:bg-primary/20 transition-colors">
                Book This Venue
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'events' && (
        <div className="space-y-3">
          {stadiumEvents.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm">No events scheduled</div>}
          {stadiumEvents.map(ev => {
            const fillRate = Math.round((ev.tickets_sold / ev.capacity) * 100);
            return (
              <div key={ev.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-foreground text-sm">{ev.event_name}</span>
                      <span className="text-xs px-2 py-0.5 rounded border border-border text-muted-foreground">{ev.event_type}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColor[ev.status] || '#6B7280', backgroundColor: `${statusColor[ev.status] || '#6B7280'}20` }}>{ev.status.replace('_', ' ')}</span>
                    </div>
                    <p className="text-muted-foreground text-xs">{ev.venue_name} · {ev.organizer}</p>
                    <p className="text-muted-foreground text-xs flex items-center gap-1"><Calendar size={10} /> {ev.date} · {ev.start_time} – {ev.end_time}</p>
                  </div>
                  <div className="text-right text-xs space-y-0.5">
                    <p className="text-primary">${ev.ticket_price}/ticket</p>
                    <p className="text-foreground">{ev.tickets_sold.toLocaleString()}/{ev.capacity.toLocaleString()} sold</p>
                    <p className="text-emerald-500">${(ev.tickets_sold * ev.ticket_price).toLocaleString()}</p>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1"><span>Ticket Sales</span><span>{fillRate}%</span></div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-primary" style={{ width: `${fillRate}%` }} />
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => { toast.info('Receipt printed'); }} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground"><Printer size={12} /> Receipt</button>
                  <button onClick={() => printCoupons(ev.id)} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground"><QrCode size={12} /> Coupons</button>
                  <button onClick={() => sellTicket(ev.id)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90"><Users size={12} /> Sell Ticket</button>
                  <button onClick={() => setDeleteId(ev.id)} className="px-2 py-1.5 border border-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/10">✕</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'new' && (
        <div className="max-w-lg">
          <form onSubmit={handleNewEvent} className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h3 className="text-foreground text-sm">Schedule New Event</h3>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Venue</label>
              <select required value={newEvent.venue_id} onChange={e => setNewEvent(p => ({ ...p, venue_id: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                <option value="">-- Select venue --</option>
                {stadiumVenues.map(v => <option key={v.id} value={v.id}>{v.name} (Cap: {v.capacity.toLocaleString()})</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Event Name</label>
              <input required value={newEvent.event_name} onChange={e => setNewEvent(p => ({ ...p, event_name: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Event Type</label>
                <select value={newEvent.event_type} onChange={e => setNewEvent(p => ({ ...p, event_type: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  {['Sports', 'Football', 'Concert', 'Exhibition', 'Show'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Ticket Price ($)</label>
                <input type="number" value={newEvent.ticket_price} onChange={e => setNewEvent(p => ({ ...p, ticket_price: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Organizer</label>
              <input required value={newEvent.organizer} onChange={e => setNewEvent(p => ({ ...p, organizer: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Organization name" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Date</label>
                <input type="date" required value={newEvent.date} onChange={e => setNewEvent(p => ({ ...p, date: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Start Time</label>
                <input type="time" value={newEvent.start_time} onChange={e => setNewEvent(p => ({ ...p, start_time: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">End Time</label>
                <input type="time" value={newEvent.end_time} onChange={e => setNewEvent(p => ({ ...p, end_time: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setTab('venues')} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Schedule Event</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} title="Remove Event" message="Remove this event from the schedule?" onConfirm={() => deleteEvent(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
