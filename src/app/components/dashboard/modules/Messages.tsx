import { useState } from 'react';
import { Mail, Reply, MailOpen, Trash2, Send, Search, ExternalLink } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

export function Messages() {
  const { messages, setMessages, addAuditEntry } = useDB();
  const { user } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'replied'>('all');
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = messages.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase()) || m.subject.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'unread' && !m.read) || (filter === 'replied' && m.replied);
    return matchSearch && matchFilter;
  });

  const selectedMsg = messages.find(m => m.id === selected);

  const openMessage = (id: string) => {
    setSelected(id);
    setReplyText('');
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: true } : m));
  };

  const sendReply = () => {
    if (!replyText.trim() || !selectedMsg) return;
    setSendingReply(true);
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === selectedMsg.id ? { ...m, replied: true, reply_text: replyText } : m));
      addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'MESSAGE_REPLIED', module: 'Messages', target: `To: ${selectedMsg.email} — Subject: ${selectedMsg.subject}`, new_value: replyText.slice(0, 80) });
      toast.success(`Reply sent to ${selectedMsg.email}`);
      setSendingReply(false);
      setReplyText('');
    }, 1000);
  };

  const deleteMessage = (id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
    if (selected === id) setSelected(null);
    toast.success('Message deleted');
    setDeleteId(null);
  };

  const unreadCount = messages.filter(m => !m.read).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Messages</h1>
          <p className="text-muted-foreground text-sm">Contact inquiries from the website — reply via email</p>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full">{unreadCount} unread</span>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-4 h-[70vh]">
        {/* Message list */}
        <div className="lg:col-span-2 bg-card border border-border rounded-lg overflow-hidden flex flex-col">
          {/* Search + filter */}
          <div className="p-3 border-b border-border space-y-2">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search messages..."
                className="w-full bg-background border border-border rounded text-xs px-3 py-2 pl-7 text-foreground focus:outline-none" />
            </div>
            <div className="flex gap-1">
              {(['all', 'unread', 'replied'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`flex-1 py-1 border rounded text-[10px] capitalize transition-colors ${filter === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-xs">
                <Mail size={24} className="mx-auto mb-2 opacity-30" />
                No messages
              </div>
            ) : (
              filtered.map(msg => (
                <button key={msg.id} onClick={() => openMessage(msg.id)}
                  className={`w-full text-left p-4 border-b border-border hover:bg-muted transition-colors ${selected === msg.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''} ${!msg.read ? 'bg-primary/5' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-xs ${!msg.read ? 'text-foreground' : 'text-muted-foreground'} truncate`}>{msg.name}</p>
                        {!msg.read && <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
                        {msg.replied && <span className="text-[9px] text-emerald-500 border border-emerald-500/30 px-1 rounded">replied</span>}
                      </div>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">{msg.subject}</p>
                      <p className="text-[10px] text-muted-foreground/60 truncate">{msg.message.slice(0, 60)}...</p>
                    </div>
                    <span className="text-[9px] text-muted-foreground flex-shrink-0">{new Date(msg.created_at).toLocaleDateString()}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Message detail */}
        <div className="lg:col-span-3 bg-card border border-border rounded-lg overflow-hidden flex flex-col">
          {!selectedMsg ? (
            <div className="flex-1 flex items-center justify-center text-center text-muted-foreground">
              <div>
                <MailOpen size={40} className="mx-auto mb-3 opacity-20" />
                <p className="text-sm">Select a message to read</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-border">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-foreground text-sm">{selectedMsg.subject}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>From: <span className="text-foreground">{selectedMsg.name}</span></span>
                      <a href={`mailto:${selectedMsg.email}`} className="text-primary hover:underline flex items-center gap-1">
                        {selectedMsg.email} <ExternalLink size={10} />
                      </a>
                      {selectedMsg.phone && <span>📞 {selectedMsg.phone}</span>}
                      <span>{new Date(selectedMsg.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                  <button onClick={() => setDeleteId(selectedMsg.id)} className="text-muted-foreground hover:text-red-400 transition-colors flex-shrink-0">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="bg-muted rounded-lg p-4 text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                  {selectedMsg.message}
                </div>

                {selectedMsg.reply_text && (
                  <div className="mt-4">
                    <p className="text-xs text-muted-foreground mb-2">↩ Your reply:</p>
                    <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                      {selectedMsg.reply_text}
                    </div>
                  </div>
                )}
              </div>

              {/* Reply area */}
              <div className="border-t border-border p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Reply size={12} />
                  Reply to <span className="text-foreground">{selectedMsg.email}</span>
                  <span className="text-muted-foreground/50 text-[10px]">(via Gmail SMTP — configure in Settings)</span>
                </div>
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  rows={4}
                  placeholder={`Dear ${selectedMsg.name},\n\nThank you for reaching out to Nguzo Camp Hotel & Resort...`}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2.5 text-foreground focus:outline-none resize-none focus:border-primary/50"
                />
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setReplyText('')} className="px-4 py-2 border border-border rounded text-xs text-muted-foreground hover:text-foreground">Clear</button>
                  <button onClick={sendReply} disabled={!replyText.trim() || sendingReply}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5">
                    {sendingReply ? <div className="w-3 h-3 border border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <Send size={12} />}
                    Send Reply
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog open={deleteId !== null} message="Delete this message permanently?" onConfirm={() => deleteMessage(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
