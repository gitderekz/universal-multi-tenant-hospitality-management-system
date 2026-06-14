import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

interface Option { value: string; label: string; sublabel?: string; }

interface Props {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
}

export function SearchableSelect({ options, value, onChange, placeholder = 'Select...', searchPlaceholder = 'Search...', className = '', required, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find(o => o.value === value);
  const filtered = options.filter(o =>
    o.label.toLowerCase().includes(query.toLowerCase()) ||
    (o.sublabel && o.sublabel.toLowerCase().includes(query.toLowerCase()))
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (opt: Option) => {
    onChange(opt.value);
    setOpen(false);
    setQuery('');
  };

  const clear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        className={`w-full flex items-center justify-between bg-card border rounded text-sm px-3 py-2 text-left transition-colors focus:outline-none ${open ? 'border-primary/60' : 'border-border'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primary/40'}`}
      >
        <span className={selected ? 'text-foreground' : 'text-muted-foreground'}>
          {selected ? (
            <span className="flex items-center gap-2">
              <span>{selected.label}</span>
              {selected.sublabel && <span className="text-muted-foreground text-xs">· {selected.sublabel}</span>}
            </span>
          ) : placeholder}
        </span>
        <div className="flex items-center gap-1">
          {value && (
            <span onClick={clear} className="text-muted-foreground hover:text-foreground p-0.5 rounded"><X size={12} /></span>
          )}
          <ChevronDown size={14} className={`text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden max-h-60">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-background border border-border rounded text-xs px-2.5 py-1.5 pl-7 text-foreground focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>
          <div className="overflow-y-auto max-h-44">
            {filtered.length === 0 ? (
              <p className="text-muted-foreground text-xs text-center py-4">No results</p>
            ) : (
              filtered.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => select(opt)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-left text-xs hover:bg-muted transition-colors ${opt.value === value ? 'text-primary bg-primary/5' : 'text-foreground'}`}
                >
                  <div>
                    <span>{opt.label}</span>
                    {opt.sublabel && <span className="text-muted-foreground ml-1.5">· {opt.sublabel}</span>}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
      {required && !value && <input tabIndex={-1} required className="sr-only" />}
    </div>
  );
}
