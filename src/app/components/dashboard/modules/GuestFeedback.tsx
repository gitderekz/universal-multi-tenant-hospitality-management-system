import { useState } from 'react';
import { Star, MessageSquare, Reply, Search, X, Plus, CheckCircle } from 'lucide-react';
import { useDB, type GuestFeedback } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

const CATEGORIES = ['Room Comfort', 'Restaurant', 'Bar', 'Swimming Pool', 'Gym & Spa', 'Staff Service', 'Cleanliness', 'Overall Experience', 'Value for Money', 'Check-in Process'];

export function GuestFeedback() {
  const { user } = useApp();
  const { guestFeedback, setGuestFeedback, rooms, addAuditEntry } = useDB();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newFeedback, setNewFeedback] = useState({ guest_name: '', room_number: '', rating: 5, category: 'Overall Experience', comment: '' });

  const occupiedRooms = rooms.filter(r => r.status === 'occupied');

  const filtered = guestFeedback.filter(f => {
    const matchSearch = f.guest_name.toLowerCase().includes(search.toLowerCase()) || f.comment.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'all' || f.category === catFilter;
    const matchRating = ratingFilter === 'all' || String(f.rating) === ratingFilter;
    return matchSearch && matchCat && matchRating;
  });

  const avgRating = guestFeedback.length > 0 ? (guestFeedback.reduce((s, f) => s + f.rating, 0) / guestFeedback.length).toFixed(1) : '0.0';
  const distribution = [5, 4, 3, 2, 1].map(r => ({ rating: r, count: guestFeedback.filter(f => f.rating === r).length }));

  const handleReply = (id: string) => {
    if (!replyText.trim()) return;
    setGuestFeedback(prev => prev.map(f => f.id === id ? { ...f, staff_response: replyText, replied: true } : f));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'FEEDBACK_REPLIED', module: 'GuestFeedback', target: guestFeedback.find(f => f.id === id)?.guest_name || '', new_value: replyText.slice(0, 80) });
    toast.success('Reply saved');
    setReplyingTo(null);
    setReplyText('');
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const fb: GuestFeedback = {
      id: `gf-${Date.now()}`, ...newFeedback,
      created_at: new Date().toISOString(), replied: false,
    };
    setGuestFeedback(prev => [fb, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'FEEDBACK_LOGGED', module: 'GuestFeedback', target: newFeedback.guest_name, new_value: `Rating: ${newFeedback.rating}/5 · ${newFeedback.category}` });
    toast.success('Feedback recorded');
    setShowNew(false);
    setNewFeedback({ guest_name: '', room_number: '', rating: 5, category: 'Overall Experience', comment: '' });
  };

  const RatingStars = ({ rating, interactive = false, onChange }: { rating: number; interactive?: boolean; onChange?: (r: number) => void }) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star} type={interactive ? 'button' : undefined} onClick={() => interactive && onChange?.(star)}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}>
          <Star size={14} fill={star <= rating ? '#F59E0B' : 'transparent'} className={star <= rating ? 'text-yellow-500' : 'text-muted-foreground'} />
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Guest Feedback</h1>
          <p className="text-muted-foreground text-sm">Guest reviews, ratings, and staff responses</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Record Feedback
        </button>
      </div>

      {/* Rating overview */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-5 text-center">
          <p className="text-5xl text-primary" style={{ fontFamily: "'Playfair Display', serif" }}>{avgRating}</p>
          <div className="flex justify-center gap-0.5 my-2">
            {[1,2,3,4,5].map(s => <Star key={s} size={16} fill={s <= Math.round(+avgRating) ? '#F59E0B' : 'transparent'} className={s <= Math.round(+avgRating) ? 'text-yellow-500' : 'text-muted-foreground'} />)}
          </div>
          <p className="text-muted-foreground text-xs">{guestFeedback.length} total reviews</p>
        </div>
        <div className="sm:col-span-2 bg-card border border-border rounded-lg p-4 space-y-2">
          {distribution.map(d => (
            <div key={d.rating} className="flex items-center gap-3">
              <span className="text-muted-foreground text-xs w-12 text-right">{d.rating} star{d.rating !== 1 ? 's' : ''}</span>
              <div className="flex-1 bg-muted rounded-full h-2">
                <div className="h-2 rounded-full bg-yellow-500" style={{ width: guestFeedback.length > 0 ? `${(d.count / guestFeedback.length) * 100}%` : '0%' }} />
              </div>
              <span className="text-muted-foreground text-xs w-6 text-right">{d.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search feedback..."
            className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none" />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
          <option value="all">All Ratings</option>
          {[5,4,3,2,1].map(r => <option key={r} value={String(r)}>{r} Stars</option>)}
        </select>
      </div>

      {/* Feedback list */}
      <div className="space-y-3">
        {filtered.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm"><MessageSquare size={32} className="mx-auto mb-2 opacity-30" />No feedback found</div>}
        {filtered.map(fb => (
          <div key={fb.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-foreground text-sm">{fb.guest_name}</span>
                  {fb.room_number && <span className="text-muted-foreground text-xs">Room {fb.room_number}</span>}
                  <span className="text-muted-foreground text-xs border border-border px-1.5 py-0.5 rounded">{fb.category}</span>
                  {fb.replied && <span className="text-emerald-500 text-xs flex items-center gap-1"><CheckCircle size={10} />Replied</span>}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s <= fb.rating ? '#F59E0B' : 'transparent'} className={s <= fb.rating ? 'text-yellow-500' : 'text-muted-foreground'} />)}
                  </div>
                  <span className="text-muted-foreground text-xs">{new Date(fb.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-foreground text-sm leading-relaxed">{fb.comment}</p>
                {fb.staff_response && (
                  <div className="bg-primary/5 border border-primary/20 rounded p-3 text-xs">
                    <p className="text-muted-foreground mb-1">Staff Response:</p>
                    <p className="text-foreground">{fb.staff_response}</p>
                  </div>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                {!fb.replied && <button onClick={() => { setReplyingTo(fb.id); setReplyText(''); }} className="flex items-center gap-1 px-2 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-primary"><Reply size={11} /> Reply</button>}
                <button onClick={() => setDeleteId(fb.id)} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><X size={11} /></button>
              </div>
            </div>
            {replyingTo === fb.id && (
              <div className="border-t border-border pt-3 space-y-2">
                <textarea value={replyText} onChange={e => setReplyText(e.target.value)} rows={3} placeholder="Type your response..." className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" />
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setReplyingTo(null)} className="px-3 py-1.5 border border-border rounded text-xs text-muted-foreground">Cancel</button>
                  <button onClick={() => handleReply(fb.id)} className="px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">Send Reply</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* New feedback modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Record Guest Feedback</h2>
            <form onSubmit={handleSubmitFeedback} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Guest Name *</label><input required value={newFeedback.guest_name} onChange={e => setNewFeedback(p => ({ ...p, guest_name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Room (optional)</label>
                  <select value={newFeedback.room_number} onChange={e => setNewFeedback(p => ({ ...p, room_number: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    <option value="">-- Select room --</option>
                    {occupiedRooms.map(r => <option key={r.id} value={r.number}>Room {r.number}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Category</label><select value={newFeedback.category} onChange={e => setNewFeedback(p => ({ ...p, category: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Rating</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} type="button" onClick={() => setNewFeedback(p => ({ ...p, rating: s }))}>
                      <Star size={24} fill={s <= newFeedback.rating ? '#F59E0B' : 'transparent'} className={s <= newFeedback.rating ? 'text-yellow-500' : 'text-muted-foreground'} />
                    </button>
                  ))}
                </div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Comment *</label><textarea required rows={4} value={newFeedback.comment} onChange={e => setNewFeedback(p => ({ ...p, comment: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" placeholder="Guest's feedback..." /></div>
              <div className="flex gap-2"><button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Record</button></div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Delete this feedback record?" onConfirm={() => { setGuestFeedback(prev => prev.filter(f => f.id !== deleteId)); setDeleteId(null); toast.success('Feedback removed'); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
