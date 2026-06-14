import { useState } from 'react';
import { Globe, Save, Eye, Image, Type, Palette, Navigation, Plus, Trash2 } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

const ALL_SERVICES = ['bar', 'restaurant', 'rooms', 'recreation', 'conference', 'supermarket', 'laundry', 'stadium', 'tours'];
const ALL_NAV = ['home', 'about', 'services', 'menu', 'rooms', 'gallery', 'contact'];

export function WebsiteManagement() {
  const { user } = useApp();
  const { websiteContent, setWebsiteContent, addAuditEntry } = useDB();

  const [tab, setTab] = useState<'hero' | 'about' | 'services' | 'gallery' | 'navigation' | 'colors'>('hero');
  const [content, setContent] = useState({ ...websiteContent });
  const [newImageUrl, setNewImageUrl] = useState('');
  const [deleteImgConfirm, setDeleteImgConfirm] = useState<number | null>(null);

  const handleSave = () => {
    setWebsiteContent(content);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'WEBSITE_CONTENT_UPDATED', module: 'WebsiteManagement', target: `Section: ${tab}`, new_value: 'Content updated' });
    toast.success('Website content saved successfully');
  };

  const toggleService = (svc: string) => {
    setContent(p => ({
      ...p,
      services_enabled: p.services_enabled.includes(svc)
        ? p.services_enabled.filter(s => s !== svc)
        : [...p.services_enabled, svc],
    }));
  };

  const toggleNav = (item: string) => {
    setContent(p => ({
      ...p,
      nav_items_enabled: p.nav_items_enabled.includes(item)
        ? p.nav_items_enabled.filter(n => n !== item)
        : [...p.nav_items_enabled, item],
    }));
  };

  const addImage = () => {
    if (!newImageUrl.trim()) return;
    setContent(p => ({ ...p, gallery_images: [...p.gallery_images, newImageUrl.trim()] }));
    setNewImageUrl('');
    toast.success('Image added to gallery');
  };

  const removeImage = (idx: number) => {
    setContent(p => ({ ...p, gallery_images: p.gallery_images.filter((_, i) => i !== idx) }));
    setDeleteImgConfirm(null);
    toast.success('Image removed from gallery');
  };

  const TABS = [
    { key: 'hero', label: 'Hero Section', icon: Type },
    { key: 'about', label: 'About Section', icon: Type },
    { key: 'services', label: 'Services', icon: Globe },
    { key: 'gallery', label: 'Gallery', icon: Image },
    { key: 'navigation', label: 'Navigation', icon: Navigation },
    { key: 'colors', label: 'Colors & Brand', icon: Palette },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Website Management</h1>
          <p className="text-muted-foreground text-sm">Manage all content displayed on the public welcome website</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.open('/', '_blank')} className="flex items-center gap-1 px-3 py-2 border border-border rounded text-xs text-muted-foreground hover:text-foreground transition-colors">
            <Eye size={12} /> Preview
          </button>
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 transition-opacity">
            <Save size={14} /> Save Changes
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        {/* Section tabs */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs border-b border-border transition-colors ${tab === t.key ? 'bg-primary/10 text-primary border-r-2 border-r-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                <t.icon size={14} /> {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-card border border-border rounded-lg p-5 space-y-5">
          {tab === 'hero' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Hero Section Content</h3>
              <div className="space-y-4">
                {[
                  { label: 'Hotel Name', key: 'hotel_name', placeholder: 'Nguzo Camp Hotel & Resort' },
                  { label: 'Hotel Tagline', key: 'hotel_tagline', placeholder: 'Est. 1995' },
                  { label: 'Main Headline', key: 'hero_title', placeholder: 'Where Luxury Meets Excellence' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-xs text-muted-foreground block mb-1">{f.label}</label>
                    <input value={(content as any)[f.key]} onChange={e => setContent(p => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none focus:border-primary/50" placeholder={f.placeholder} />
                  </div>
                ))}
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Subtitle / Description</label>
                  <textarea rows={3} value={content.hero_subtitle} onChange={e => setContent(p => ({ ...p, hero_subtitle: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none focus:border-primary/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Primary CTA Button Text</label>
                    <input value={content.hero_cta_primary} onChange={e => setContent(p => ({ ...p, hero_cta_primary: e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Book Now" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Secondary CTA Button Text</label>
                    <input value={content.hero_cta_secondary} onChange={e => setContent(p => ({ ...p, hero_cta_secondary: e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Explore Services" />
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'about' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">About Section Content</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">About Title</label>
                  <input value={content.about_title} onChange={e => setContent(p => ({ ...p, about_title: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none focus:border-primary/50" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">About Subtitle</label>
                  <input value={content.about_subtitle} onChange={e => setContent(p => ({ ...p, about_subtitle: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none focus:border-primary/50" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">About Description</label>
                  <textarea rows={5} value={content.about_desc} onChange={e => setContent(p => ({ ...p, about_desc: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none focus:border-primary/50" />
                </div>
              </div>
            </>
          )}

          {tab === 'services' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Enable / Disable Services</h3>
              <p className="text-muted-foreground text-xs">Toggle which services appear on the public website Services section.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                {ALL_SERVICES.map(svc => {
                  const enabled = content.services_enabled.includes(svc);
                  return (
                    <button key={svc} onClick={() => toggleService(svc)}
                      className={`p-3 border rounded text-xs capitalize transition-colors flex items-center justify-between ${enabled ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {svc.replace('_', ' ')}
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${enabled ? 'border-primary bg-primary' : 'border-muted-foreground'}`}>
                        {enabled && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'gallery' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Gallery Images</h3>
              <div className="flex gap-2">
                <input value={newImageUrl} onChange={e => setNewImageUrl(e.target.value)}
                  className="flex-1 bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none focus:border-primary/50"
                  placeholder="Paste Unsplash or image URL..." />
                <button onClick={addImage} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                  <Plus size={12} /> Add
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                {content.gallery_images.map((url, idx) => (
                  <div key={idx} className="relative group rounded overflow-hidden bg-muted aspect-[4/3]">
                    <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button onClick={() => setDeleteImgConfirm(idx)} className="bg-red-600 text-white rounded p-1.5">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <span className="absolute bottom-1 left-1 text-[9px] text-white bg-black/50 px-1 rounded">#{idx + 1}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'navigation' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Navigation Menu Items</h3>
              <p className="text-muted-foreground text-xs mb-4">Toggle which items appear in the website navigation bar.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {ALL_NAV.map(item => {
                  const enabled = content.nav_items_enabled.includes(item);
                  return (
                    <button key={item} onClick={() => toggleNav(item)}
                      className={`p-3 border rounded text-xs capitalize transition-colors flex items-center justify-between ${enabled ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {item}
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${enabled ? 'border-primary bg-primary' : 'border-muted-foreground'}`}>
                        {enabled && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'colors' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Brand Colors</h3>
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-muted-foreground block mb-2">Primary Color (Gold accent)</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={content.primary_color} onChange={e => setContent(p => ({ ...p, primary_color: e.target.value }))}
                      className="w-12 h-12 rounded border border-border cursor-pointer" />
                    <div>
                      <p className="text-foreground text-sm" style={{ color: content.primary_color }}>{content.primary_color}</p>
                      <p className="text-muted-foreground text-xs">Used for buttons, accents, highlights</p>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-2">Accent Color (Deep navy)</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={content.accent_color} onChange={e => setContent(p => ({ ...p, accent_color: e.target.value }))}
                      className="w-12 h-12 rounded border border-border cursor-pointer" />
                    <div>
                      <p className="text-foreground text-sm" style={{ color: content.accent_color }}>{content.accent_color}</p>
                      <p className="text-muted-foreground text-xs">Used for backgrounds, secondary areas</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-4 border border-border rounded">
                <p className="text-xs text-muted-foreground mb-2">Preview</p>
                <div className="flex gap-2">
                  <div className="flex-1 py-2.5 rounded text-center text-xs text-white" style={{ backgroundColor: content.primary_color }}>
                    Primary Button
                  </div>
                  <div className="flex-1 py-2.5 rounded text-center text-xs text-white" style={{ backgroundColor: content.accent_color }}>
                    Accent Element
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog open={deleteImgConfirm !== null} title="Remove Image" message="Remove this image from the gallery?" confirmLabel="Remove" onConfirm={() => removeImage(deleteImgConfirm!)} onCancel={() => setDeleteImgConfirm(null)} />
    </div>
  );
}
