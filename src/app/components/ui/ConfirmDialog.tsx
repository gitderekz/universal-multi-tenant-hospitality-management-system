import { AlertTriangle } from 'lucide-react';

interface Props {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title = 'Confirm Action', message, confirmLabel = 'Delete', cancelLabel = 'Cancel', destructive = true, onConfirm, onCancel }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4" onClick={onCancel}>
      <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${destructive ? 'bg-red-500/20' : 'bg-primary/20'}`}>
            <AlertTriangle size={18} className={destructive ? 'text-red-400' : 'text-primary'} />
          </div>
          <div>
            <h3 className="text-foreground text-sm">{title}</h3>
            <p className="text-muted-foreground text-xs mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground hover:text-foreground transition-colors">{cancelLabel}</button>
          <button onClick={onConfirm} className={`flex-1 py-2 rounded text-sm text-white transition-colors ${destructive ? 'bg-red-600 hover:bg-red-700' : 'bg-primary hover:opacity-90 text-primary-foreground'}`}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
