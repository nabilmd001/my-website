import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import {
  DIRECTOR_PORTRAIT_IMAGE,
  FOUNDER_PORTRAIT_IMAGE,
  HERO_BANNER_IMAGE,
  HERO_CAMPUS_BANNER_IMAGE,
  HERO_SURVEILLANCE_BANNER_IMAGE,
} from '../../data/seedCatalog';
import {
  clampSliderInterval,
  createNewBannerSlide,
  HERO_ANIMATION_OPTIONS,
  MAX_HERO_BANNERS,
  normalizeHeroCms,
} from '../../lib/heroSlider';
import {
  adminDeleteAdminUser,
  adminDeleteBlog,
  adminDeleteProject,
  adminDeleteService,
  adminDeleteTestimonial,
  adminSaveAdminUser,
  adminSaveBlog,
  adminSaveCmsSection,
  adminSaveProject,
  adminSaveService,
  adminSaveTestimonial,
  sanitizeId,
  toSlug,
  uploadAssetToStorage,
} from '../../services/firestoreService';
import type {
  ActivityLog,
  AdminRole,
  AdminUserRecord,
  BlogPost,
  HeroAnimationStyle,
  HeroBannerSlide,
  ProjectItem,
  ServiceItem,
  SiteCmsState,
  Testimonial,
} from '../../types/domain';

interface BaseProps {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onRefresh: () => Promise<void>;
  onConfirm: (title: string, body: string, action: () => Promise<void>) => void;
}

// ----------------------------------------------------------------------------
// 8. SERVICES MODULE
// ----------------------------------------------------------------------------
export const ServicesModule: React.FC<BaseProps & { services: ServiceItem[] }> = ({
  services,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
}) => {
  const [editing, setEditing] = useState<ServiceItem | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await adminSaveService({ ...editing, id: editing.id || sanitizeId(`srv-${toSlug(editing.title)}`) });
      setEditing(null);
      await onRefresh();
      onSuccess('Service / solution saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: '',
              title: '',
              slug: '',
              summary: '',
              description: '',
              deliverables: ['Site Assessment', 'Deployment & Testing'],
              category: 'service',
              displayOrder: services.length + 1,
              published: true,
            })
          }
          className="px-4 py-2 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service / Solution</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md md:col-span-2" />
            <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as 'solution' | 'service' })} className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white">
              <option value="solution">IT Solution</option>
              <option value="service">Technical Service</option>
            </select>
          </div>
          <input required placeholder="Short Summary" value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <textarea rows={3} placeholder="Detailed Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <input
            placeholder="Deliverables (comma separated)"
            value={editing.deliverables.join(', ')}
            onChange={(e) => setEditing({ ...editing, deliverables: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm border border-slate-300 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold bg-[#10233F] text-white rounded-md">Save</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {services.map((s) => (
          <div key={s.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#10233F]">{s.title}</p>
              <p className="text-xs text-slate-500 capitalize">{s.category} · {s.summary}</p>
            </div>
            <div className="space-x-3 shrink-0">
              <button type="button" onClick={() => setEditing(s)} className="text-xs font-semibold text-[#2563EB]">Edit</button>
              <button
                type="button"
                onClick={() =>
                  onConfirm('Delete Service', `Delete "${s.title}"?`, async () => {
                    await adminDeleteService(s.id);
                    await onRefresh();
                    onSuccess('Service deleted.');
                  })
                }
                className="text-xs font-semibold text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 9. PROJECTS MODULE
// ----------------------------------------------------------------------------
export const ProjectsModule: React.FC<BaseProps & { projects: ProjectItem[] }> = ({
  projects,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
}) => {
  const [editing, setEditing] = useState<ProjectItem | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await adminSaveProject({ ...editing, id: editing.id || sanitizeId(`proj-${toSlug(editing.title)}`) });
      setEditing(null);
      await onRefresh();
      onSuccess('Project saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: '',
              title: '',
              clientName: '',
              sector: 'Corporate',
              location: 'Dhaka',
              summary: '',
              outcomeMetric: '',
              featured: true,
              published: true,
              completedYear: String(new Date().getFullYear()),
            })
          }
          className="px-4 py-2 bg-[#10233F] text-white text-sm font-semibold rounded-md inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Project Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
            <input required placeholder="Client Name" value={editing.clientName} onChange={(e) => setEditing({ ...editing, clientName: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
            <input required placeholder="Sector" value={editing.sector} onChange={(e) => setEditing({ ...editing, sector: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
            <input required placeholder="Location" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
          <input required placeholder="Measured Outcome (e.g. 99.98% Network Uptime)" value={editing.outcomeMetric} onChange={(e) => setEditing({ ...editing, outcomeMetric: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <textarea required rows={3} placeholder="Summary" value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm border border-slate-300 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold bg-[#10233F] text-white rounded-md">Save Project</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {projects.map((p) => (
          <div key={p.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#10233F]">{p.title}</p>
              <p className="text-xs text-slate-500">{p.clientName} · {p.location} · {p.outcomeMetric}</p>
            </div>
            <div className="space-x-3 shrink-0">
              <button type="button" onClick={() => setEditing(p)} className="text-xs font-semibold text-[#2563EB]">Edit</button>
              <button
                type="button"
                onClick={() =>
                  onConfirm('Delete Project', `Delete "${p.title}"?`, async () => {
                    await adminDeleteProject(p.id);
                    await onRefresh();
                    onSuccess('Project deleted.');
                  })
                }
                className="text-xs font-semibold text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 10. BLOG MODULE
// ----------------------------------------------------------------------------
export const BlogModule: React.FC<BaseProps & { blogs: BlogPost[] }> = ({
  blogs,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
}) => {
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await adminSaveBlog({
        ...editing,
        id: editing.id || sanitizeId(`blog-${toSlug(editing.title)}`),
        slug: editing.slug || toSlug(editing.title),
      });
      setEditing(null);
      await onRefresh();
      onSuccess('Blog post published.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: '',
              title: '',
              slug: '',
              category: 'Enterprise Networking',
              authorName: 'Engineering Desk',
              readTime: '4 min read',
              excerpt: '',
              content: '',
              published: true,
              publishedAt: new Date().toISOString(),
            })
          }
          className="px-4 py-2 bg-[#10233F] text-white text-sm font-semibold rounded-md inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Write Blog Post</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Article Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md md:col-span-2" />
            <input required placeholder="Category" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Author Name" value={editing.authorName} onChange={(e) => setEditing({ ...editing, authorName: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
            <input placeholder="Read Time" value={editing.readTime} onChange={(e) => setEditing({ ...editing, readTime: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
          <input required placeholder="Excerpt" value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <textarea required rows={6} placeholder="Article Content" value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {editing.coverImage && (
                <img
                  src={editing.coverImage}
                  alt="Article cover preview"
                  className="w-16 h-11 rounded object-cover border border-slate-200"
                />
              )}
              <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-slate-300 rounded text-xs font-medium cursor-pointer hover:bg-slate-50">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingCover ? 'Uploading...' : 'Upload Cover Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingCover}
                  className="sr-only"
                  onChange={async (e) => {
                    const inputEl = e.target;
                    const file = inputEl.files?.[0];
                    if (!file) return;
                    setUploadingCover(true);
                    try {
                      const url = await uploadAssetToStorage('blogs', file);
                      setEditing({ ...editing, coverImage: url });
                      onSuccess('Cover image uploaded.');
                    } catch (err) {
                      onError(err instanceof Error ? err.message : 'Upload failed.');
                    } finally {
                      inputEl.value = '';
                      setUploadingCover(false);
                    }
                  }}
                />
              </label>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm border border-slate-300 rounded-md">Cancel</button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold bg-[#10233F] text-white rounded-md">Publish Article</button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {blogs.map((b) => (
          <div key={b.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#10233F]">{b.title}</p>
              <p className="text-xs text-slate-500">{b.category} · {b.authorName}</p>
            </div>
            <div className="space-x-3 shrink-0">
              <button type="button" onClick={() => setEditing(b)} className="text-xs font-semibold text-[#2563EB]">Edit</button>
              <button
                type="button"
                onClick={() =>
                  onConfirm('Delete Blog Post', `Delete "${b.title}"?`, async () => {
                    await adminDeleteBlog(b.id);
                    await onRefresh();
                    onSuccess('Article deleted.');
                  })
                }
                className="text-xs font-semibold text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 11. TESTIMONIALS MODULE
// ----------------------------------------------------------------------------
export const TestimonialsModule: React.FC<BaseProps & { testimonials: Testimonial[] }> = ({
  testimonials,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
}) => {
  const [clientName, setClientName] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [quote, setQuote] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveTestimonial({
        id: sanitizeId(`test-${toSlug(clientName)}-${Date.now()}`),
        clientName,
        role,
        organization,
        quote,
        published: true,
      });
      setClientName('');
      setRole('');
      setOrganization('');
      setQuote('');
      await onRefresh();
      onSuccess('Testimonial added.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {testimonials.map((t) => (
          <div key={t.id} className="p-5 flex justify-between gap-4">
            <div>
              <p className="text-sm text-slate-700 mb-2">“{t.quote}”</p>
              <p className="text-xs font-semibold text-[#10233F]">{t.clientName} · {t.role} · {t.organization}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onConfirm('Delete Testimonial', `Delete testimonial from ${t.clientName}?`, async () => {
                  await adminDeleteTestimonial(t.id);
                  await onRefresh();
                  onSuccess('Testimonial deleted.');
                })
              }
              className="text-xs font-semibold text-red-600 shrink-0"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <h3 className="font-display text-base font-bold text-[#10233F]">Add Client Testimonial</h3>
        <input required placeholder="Client Name" value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <input required placeholder="Role / Title" value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <input required placeholder="Organization" value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <textarea required rows={3} placeholder="Testimonial Quote" value={quote} onChange={(e) => setQuote(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <button type="submit" className="px-4 py-2 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]">
          Publish Testimonial
        </button>
      </form>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 12 & 13. FOUNDER & DIRECTOR MESSAGE MODULE
// ----------------------------------------------------------------------------
export const LeadershipMessageModule: React.FC<
  BaseProps & { which: 'founderMessage' | 'directorMessage'; cms: SiteCmsState }
> = ({ which, cms, onSuccess, onError, onRefresh }) => {
  const defaultPortrait = which === 'founderMessage' ? FOUNDER_PORTRAIT_IMAGE : DIRECTOR_PORTRAIT_IMAGE;
  const roleLabel = which === 'founderMessage' ? 'Founder' : 'Director';
  const [form, setForm] = useState(cms[which]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setForm(cms[which]);
  }, [cms, which]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        photoUrl: form.photoUrl?.trim() || defaultPortrait,
      };
      await adminSaveCmsSection('homepageContent', which, payload);
      await onRefresh();
      onSuccess(`${roleLabel} message and portrait saved.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAssetToStorage('leadership', file);
      const nextForm = { ...form, photoUrl: url };
      setForm(nextForm);
      await adminSaveCmsSection('homepageContent', which, nextForm);
      await onRefresh();
      onSuccess(`${roleLabel} portrait uploaded and saved.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      inputEl.value = '';
      setUploading(false);
    }
  };

  const activePhotoSrc = form.photoUrl || defaultPortrait;

  return (
    <form onSubmit={handleSave} className="max-w-2xl bg-white border border-slate-200 rounded-lg p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-200">
        <img
          src={activePhotoSrc}
          alt={form.name || `${roleLabel} portrait`}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (e.currentTarget.src !== window.location.origin + defaultPortrait) {
              e.currentTarget.src = defaultPortrait;
            }
          }}
          className="w-24 h-24 rounded-lg object-cover border border-slate-200 bg-[#F7F9FC] shrink-0"
        />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">{roleLabel} Portrait</p>
          <p className="font-display text-base font-bold text-[#10233F] truncate">{form.name}</p>
          <p className="text-xs text-slate-500 truncate mb-3">{form.designation}</p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#10233F] text-white rounded text-xs font-semibold cursor-pointer hover:bg-[#2563EB] transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading Photo...' : `Upload ${roleLabel} Photo`}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                disabled={uploading}
                className="sr-only"
                onChange={handlePortraitUpload}
              />
            </label>
            {form.photoUrl && form.photoUrl !== defaultPortrait && (
              <button
                type="button"
                onClick={async () => {
                  const nextForm = { ...form, photoUrl: defaultPortrait };
                  setForm(nextForm);
                  try {
                    await adminSaveCmsSection('homepageContent', which, nextForm);
                    await onRefresh();
                    onSuccess(`${roleLabel} portrait reset to default.`);
                  } catch (err) {
                    onError(err instanceof Error ? err.message : 'Reset failed.');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-700 hover:border-[#10233F]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Default</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Executive Name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
          <input required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Quote Headline</label>
        <input required value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
        <textarea rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Or Paste External Photo URL</label>
        <input
          value={form.photoUrl.startsWith('data:') ? '' : form.photoUrl}
          onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
          placeholder={form.photoUrl.startsWith('data:') ? 'Custom uploaded portrait saved — or paste an https:// image URL' : 'https://... or /src/assets/images/...'}
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
        />
      </div>
      <button type="submit" className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]">
        Save Message
      </button>
    </form>
  );
};

// ----------------------------------------------------------------------------
// 14. HOMEPAGE CMS MODULE
// ----------------------------------------------------------------------------
const DEFAULT_SLIDE_FALLBACKS = [
  HERO_BANNER_IMAGE,
  HERO_SURVEILLANCE_BANNER_IMAGE,
  HERO_CAMPUS_BANNER_IMAGE,
];

export const HomepageCmsModule: React.FC<BaseProps & { cms: SiteCmsState }> = ({
  cms,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [hero, setHero] = useState(() => normalizeHeroCms(cms.hero, cms.hero));
  const [uploadingBannerId, setUploadingBannerId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setHero(normalizeHeroCms(cms.hero, cms.hero));
  }, [cms.hero]);

  const banners = hero.banners || [];
  const slider = hero.slider || {
    animationStyle: 'classic-slide' as HeroAnimationStyle,
    autoplay: true,
    intervalSeconds: 5,
    pauseOnHover: true,
  };

  const persistHeroState = async (
    nextRaw: SiteCmsState['hero'],
    successMessage: string,
  ) => {
    const normalized = normalizeHeroCms(nextRaw, cms.hero);
    setHero(normalized);
    setSaving(true);
    try {
      await adminSaveCmsSection('homepageContent', 'hero', normalized);
      await onRefresh();
      onSuccess(successMessage);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistHeroState(hero, 'Homepage banners and animation settings published.');
  };

  const updateSlide = (id: string, patch: Partial<HeroBannerSlide>) => {
    setHero((prev) => ({
      ...prev,
      banners: (prev.banners || []).map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const moveSlide = (index: number, delta: -1 | 1) => {
    setHero((prev) => {
      const list = [...(prev.banners || [])];
      const target = index + delta;
      if (target < 0 || target >= list.length) return prev;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return { ...prev, banners: list };
    });
  };

  const removeSlide = (id: string) => {
    setHero((prev) => {
      const list = prev.banners || [];
      if (list.length <= 1) return prev;
      return { ...prev, banners: list.filter((b) => b.id !== id) };
    });
  };

  const addSlide = () => {
    if (banners.length >= MAX_HERO_BANNERS) return;
    const fallbackImg = DEFAULT_SLIDE_FALLBACKS[banners.length % DEFAULT_SLIDE_FALLBACKS.length];
    const newSlide = createNewBannerSlide(banners.length, fallbackImg);
    setHero((prev) => ({
      ...prev,
      banners: [...(prev.banners || []), newSlide],
    }));
  };

  const activeCount = banners.filter((b) => b.active !== false).length;

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      {/* 1. Classic Animation & Carousel Behavior */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h3 className="font-display text-base font-bold text-[#10233F]">
              Hero Banner Animation & Slider Controls
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose a classic corporate transition style and pacing across your homepage banners.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
            {activeCount} of {banners.length} banners active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="hero-animation-style" className="block text-xs font-medium text-slate-700 mb-1">
              Banner Animation Style
            </label>
            <select
              id="hero-animation-style"
              value={slider.animationStyle}
              onChange={(e) =>
                setHero((prev) => ({
                  ...prev,
                  slider: { ...slider, animationStyle: e.target.value as HeroAnimationStyle },
                }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              {HERO_ANIMATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">
              {HERO_ANIMATION_OPTIONS.find((o) => o.value === slider.animationStyle)?.description}
            </p>
          </div>

          <div>
            <label htmlFor="hero-interval-sec" className="block text-xs font-medium text-slate-700 mb-1">
              Auto-Slide Interval (Seconds)
            </label>
            <select
              id="hero-interval-sec"
              value={slider.intervalSeconds}
              onChange={(e) =>
                setHero((prev) => ({
                  ...prev,
                  slider: { ...slider, intervalSeconds: clampSliderInterval(e.target.value) },
                }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white font-mono tabular-nums"
            >
              {[3, 4, 5, 6, 8, 10, 12].map((sec) => (
                <option key={sec} value={sec}>
                  {sec} seconds
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">
              Controls timing between automatic banner transitions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={slider.autoplay}
              onChange={(e) =>
                setHero((prev) => ({
                  ...prev,
                  slider: { ...slider, autoplay: e.target.checked },
                }))
              }
              className="rounded border-slate-300"
            />
            <span>Auto-slide banners automatically</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={slider.pauseOnHover}
              onChange={(e) =>
                setHero((prev) => ({
                  ...prev,
                  slider: { ...slider, pauseOnHover: e.target.checked },
                }))
              }
              className="rounded border-slate-300"
            />
            <span>Pause animation when visitor hovers</span>
          </label>
        </div>
      </div>

      {/* 2. Multi-Banner Slides Manager */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <h3 className="font-display text-base font-bold text-[#10233F]">
              Widescreen Banner Slides (1920 × 768 px)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Add up to {MAX_HERO_BANNERS} promotional or corporate banners. Each slide can have its own headline and button.
            </p>
          </div>
          <button
            type="button"
            disabled={banners.length >= MAX_HERO_BANNERS}
            onClick={addSlide}
            className="px-4 py-2 bg-[#10233F] text-white text-xs font-semibold rounded-md hover:bg-[#2563EB] transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Banner Slide</span>
          </button>
        </div>

        <div className="space-y-6">
          {banners.map((slide, idx) => {
            const fallbackImg = DEFAULT_SLIDE_FALLBACKS[idx] || HERO_BANNER_IMAGE;
            const isUploadingThis = uploadingBannerId === slide.id;
            return (
              <div
                key={slide.id}
                className="border border-slate-200 rounded-lg p-5 bg-[#F7F9FC] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[#10233F] tabular-nums">
                      Banner {String(idx + 1).padStart(2, '0')}
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slide.active !== false}
                        onChange={(e) => updateSlide(slide.id, { active: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      <span>Visible on Homepage</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSlide(idx, -1)}
                      aria-label={`Move Banner ${idx + 1} up`}
                      className="p-1.5 bg-white border border-slate-300 rounded text-slate-700 hover:border-[#10233F] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === banners.length - 1}
                      onClick={() => moveSlide(idx, 1)}
                      aria-label={`Move Banner ${idx + 1} down`}
                      className="p-1.5 bg-white border border-slate-300 rounded text-slate-700 hover:border-[#10233F] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {banners.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSlide(slide.id)}
                        aria-label={`Delete Banner ${idx + 1}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-red-200 text-red-600 rounded text-xs font-semibold hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Preview & Upload */}
                <div className="w-full aspect-[1920/768] rounded-md overflow-hidden border border-slate-200 bg-[#10233F]">
                  <img
                    src={slide.imageUrl || fallbackImg}
                    alt={`Banner ${idx + 1} preview (1920 × 768 px)`}
                    onError={(e) => {
                      if (e.currentTarget.src !== window.location.origin + fallbackImg) {
                        e.currentTarget.src = fallbackImg;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#10233F] text-white rounded text-xs font-semibold cursor-pointer hover:bg-[#2563EB] transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingThis ? 'Uploading...' : `Upload Banner ${idx + 1} (1920 × 768)`}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        disabled={isUploadingThis}
                        className="sr-only"
                        onChange={async (e) => {
                          const inputEl = e.target;
                          const file = inputEl.files?.[0];
                          if (!file) return;
                          setUploadingBannerId(slide.id);
                          try {
                            const url = await uploadAssetToStorage('banners', file);
                            const nextHero: SiteCmsState['hero'] = {
                              ...hero,
                              banners: banners.map((b) =>
                                b.id === slide.id ? { ...b, imageUrl: url } : b,
                              ),
                            };
                            await persistHeroState(
                              nextHero,
                              `Banner ${idx + 1} (1920 × 768) uploaded and saved.`,
                            );
                          } catch (err) {
                            onError(err instanceof Error ? err.message : 'Upload failed.');
                          } finally {
                            inputEl.value = '';
                            setUploadingBannerId(null);
                          }
                        }}
                      />
                    </label>
                    {slide.imageUrl !== fallbackImg && (
                      <button
                        type="button"
                        onClick={() => updateSlide(slide.id, { imageUrl: fallbackImg })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-medium text-slate-700 hover:border-[#10233F] cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset Image</span>
                      </button>
                    )}
                  </div>

                  <div className="flex-1 min-w-[220px]">
                    <input
                      value={slide.imageUrl.startsWith('data:') ? '' : slide.imageUrl}
                      onChange={(e) => updateSlide(slide.id, { imageUrl: e.target.value })}
                      placeholder={
                        slide.imageUrl.startsWith('data:')
                          ? 'Custom uploaded 1920 × 768 banner saved — or paste URL'
                          : 'Or paste image URL (https://... or /src/assets/images/...)'
                      }
                      aria-label={`Banner ${idx + 1} Image URL`}
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                </div>

                {/* Per-Slide Headline & CTA Override */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Slide Eyebrow (optional)
                    </label>
                    <input
                      value={slide.eyebrow || ''}
                      onChange={(e) => updateSlide(slide.id, { eyebrow: e.target.value })}
                      placeholder={hero.eyebrow}
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Slide Headline (optional)
                    </label>
                    <input
                      value={slide.headline || ''}
                      onChange={(e) => updateSlide(slide.id, { headline: e.target.value })}
                      placeholder={hero.headline}
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Slide Subheadline (optional)
                    </label>
                    <input
                      value={slide.subheadline || ''}
                      onChange={(e) => updateSlide(slide.id, { subheadline: e.target.value })}
                      placeholder="Leave blank to inherit main hero subheadline"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Primary CTA Label (optional)
                    </label>
                    <input
                      value={slide.ctaLabel || ''}
                      onChange={(e) => updateSlide(slide.id, { ctaLabel: e.target.value })}
                      placeholder={hero.primaryCtaLabel}
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Primary CTA Link Path
                    </label>
                    <input
                      value={slide.ctaPath || ''}
                      onChange={(e) => updateSlide(slide.id, { ctaPath: e.target.value })}
                      placeholder={hero.primaryCtaPath}
                      className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Default Hero Copy & Fallback CTA */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#10233F]">
          Default Hero Copy & Secondary Action
        </h3>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Default Eyebrow</label>
          <input value={hero.eyebrow} onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Default Hero Headline</label>
          <input value={hero.headline} onChange={(e) => setHero({ ...hero, headline: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Default Hero Subheadline</label>
          <textarea rows={2} value={hero.subheadline} onChange={(e) => setHero({ ...hero, subheadline: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Default Primary CTA Label</label>
            <input value={hero.primaryCtaLabel} onChange={(e) => setHero({ ...hero, primaryCtaLabel: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Secondary CTA Label</label>
            <input value={hero.secondaryCtaLabel} onChange={(e) => setHero({ ...hero, secondaryCtaLabel: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] transition-colors disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Publishing...' : 'Publish Homepage Changes'}
        </button>
      </div>
    </form>
  );
};

// ----------------------------------------------------------------------------
// 15, 16, 17, 18. ABOUT, CONTACT, NAVIGATION, SEO MODULES
// ----------------------------------------------------------------------------
export const AboutCmsModule: React.FC<BaseProps & { cms: SiteCmsState }> = ({
  cms,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [about, setAbout] = useState(cms.about);

  useEffect(() => {
    setAbout(cms.about);
  }, [cms.about]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveCmsSection('companyInformation', 'about', about);
      await onRefresh();
      onSuccess('About Us content updated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-2xl bg-white border border-slate-200 rounded-lg p-6 space-y-4">
      <h3 className="font-display text-base font-bold text-[#10233F]">About Us, Mission & Vision</h3>
      <input value={about.headline} onChange={(e) => setAbout({ ...about, headline: e.target.value })} placeholder="Headline" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      <textarea rows={3} value={about.overview} onChange={(e) => setAbout({ ...about, overview: e.target.value })} placeholder="Company Overview" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      <textarea rows={2} value={about.mission} onChange={(e) => setAbout({ ...about, mission: e.target.value })} placeholder="Mission" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      <textarea rows={2} value={about.vision} onChange={(e) => setAbout({ ...about, vision: e.target.value })} placeholder="Vision" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      <button type="submit" className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md">Save About Us</button>
    </form>
  );
};

export const ContactCmsModule: React.FC<BaseProps & { cms: SiteCmsState }> = ({
  cms,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [general, setGeneral] = useState(cms.general);

  useEffect(() => {
    setGeneral(cms.general);
  }, [cms.general]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveCmsSection('websiteSettings', 'general', general);
      await onRefresh();
      onSuccess('Contact & social links updated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-2xl bg-white border border-slate-200 rounded-lg p-6 space-y-4">
      <h3 className="font-display text-base font-bold text-[#10233F]">Contact Information & Social Links</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input value={general.supportEmail} onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })} placeholder="Support Email" className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <input value={general.supportPhone} onChange={(e) => setGeneral({ ...general, supportPhone: e.target.value })} placeholder="Support Phone" className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <input value={general.hotline} onChange={(e) => setGeneral({ ...general, hotline: e.target.value })} placeholder="Hotline" className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <input value={general.businessHours} onChange={(e) => setGeneral({ ...general, businessHours: e.target.value })} placeholder="Business Hours" className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>
      <input value={general.officeAddress} onChange={(e) => setGeneral({ ...general, officeAddress: e.target.value })} placeholder="Office Address" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input value={general.socialLinks.facebook} onChange={(e) => setGeneral({ ...general, socialLinks: { ...general.socialLinks, facebook: e.target.value } })} placeholder="Facebook URL" className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <input value={general.socialLinks.linkedin} onChange={(e) => setGeneral({ ...general, socialLinks: { ...general.socialLinks, linkedin: e.target.value } })} placeholder="LinkedIn URL" className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <input value={general.socialLinks.youtube} onChange={(e) => setGeneral({ ...general, socialLinks: { ...general.socialLinks, youtube: e.target.value } })} placeholder="YouTube URL" className="px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>
      <button type="submit" className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md">Save Contact Info</button>
    </form>
  );
};

export const NavigationCmsModule: React.FC<BaseProps & { cms: SiteCmsState }> = ({
  cms,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [links, setLinks] = useState(cms.navigation.primaryLinks);

  useEffect(() => {
    setLinks(cms.navigation.primaryLinks);
  }, [cms.navigation.primaryLinks]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveCmsSection('websiteSettings', 'navigation', { primaryLinks: links });
      await onRefresh();
      onSuccess('Website navigation updated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-xl bg-white border border-slate-200 rounded-lg p-6 space-y-4">
      <h3 className="font-display text-base font-bold text-[#10233F]">Primary Header Navigation</h3>
      {links.map((item, idx) => (
        <div key={idx} className="grid grid-cols-2 gap-3">
          <input
            value={item.label}
            onChange={(e) => setLinks(links.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l)))}
            placeholder="Label"
            className="px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
          <input
            value={item.path}
            onChange={(e) => setLinks(links.map((l, i) => (i === idx ? { ...l, path: e.target.value } : l)))}
            placeholder="/path"
            className="px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
          />
        </div>
      ))}
      <button type="submit" className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md">Save Navigation</button>
    </form>
  );
};

export const SeoSettingsModule: React.FC<BaseProps & { cms: SiteCmsState }> = ({
  cms,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [seo, setSeo] = useState(cms.seo);

  useEffect(() => {
    setSeo(cms.seo);
  }, [cms.seo]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveCmsSection('websiteSettings', 'seo', seo);
      await onRefresh();
      onSuccess('SEO metadata saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-2xl bg-white border border-slate-200 rounded-lg p-6 space-y-4">
      <h3 className="font-display text-base font-bold text-[#10233F]">SEO Metadata Settings</h3>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Site Title</label>
        <input value={seo.siteTitle} onChange={(e) => setSeo({ ...seo, siteTitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Meta Description</label>
        <textarea rows={2} value={seo.metaDescription} onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Keywords</label>
        <input value={seo.keywords} onChange={(e) => setSeo({ ...seo, keywords: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>
      <button type="submit" className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md">Save SEO Metadata</button>
    </form>
  );
};

// ----------------------------------------------------------------------------
// 19 & 20. ADMIN USERS & ROLE MANAGEMENT
// ----------------------------------------------------------------------------
export const AdminUsersAndRolesModule: React.FC<BaseProps & { admins: AdminUserRecord[] }> = ({
  admins,
  onSuccess,
  onError,
  onRefresh,
  onConfirm,
}) => {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<AdminRole>('admin');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveAdminUser({ uid, email, name, role, active: true });
      setUid('');
      setEmail('');
      setName('');
      await onRefresh();
      onSuccess('Admin role assigned.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Only Super Admin can modify admin users.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="font-display text-base font-bold text-[#10233F]">Authorized Admin Users</h3>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-500">Bootstrapped Super Admin active. Add delegated administrator records on the right.</td></tr>
              ) : (
                admins.map((a) => (
                  <tr key={a.uid}>
                    <td className="px-4 py-3 font-medium text-[#10233F]">{a.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{a.email}</td>
                    <td className="px-4 py-3 font-mono text-xs">{a.role}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onConfirm('Revoke Admin', `Remove admin access for ${a.email}?`, async () => {
                            await adminDeleteAdminUser(a.uid);
                            await onRefresh();
                            onSuccess('Admin user removed.');
                          })
                        }
                        className="text-xs font-semibold text-red-600"
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleSave} className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-[#10233F]">Provision Admin Role</h3>
          <input required placeholder="Firebase User UID" value={uid} onChange={(e) => setUid(e.target.value)} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
          <input required type="email" placeholder="Admin Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
          <select value={role} onChange={(e) => setRole(e.target.value as AdminRole)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white">
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="product_manager">Product Manager</option>
            <option value="order_manager">Order Manager</option>
            <option value="content_manager">Content Manager</option>
          </select>
          <button type="submit" className="w-full py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md">
            Assign Admin Role
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h3 className="font-display text-base font-bold text-[#10233F] mb-3">Role Capability Matrix</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          <div className="p-3 bg-[#F7F9FC] border border-slate-200 rounded"><p className="font-bold text-[#10233F]">Super Admin</p><p className="text-slate-600 mt-1">Full system access, role provisioning, settings, deletion</p></div>
          <div className="p-3 bg-[#F7F9FC] border border-slate-200 rounded"><p className="font-bold text-[#10233F]">Admin</p><p className="text-slate-600 mt-1">Products, orders, payments, CMS, customers</p></div>
          <div className="p-3 bg-[#F7F9FC] border border-slate-200 rounded"><p className="font-bold text-[#10233F]">Product Manager</p><p className="text-slate-600 mt-1">Catalog, categories, stock & inventory adjustments</p></div>
          <div className="p-3 bg-[#F7F9FC] border border-slate-200 rounded"><p className="font-bold text-[#10233F]">Order Manager</p><p className="text-slate-600 mt-1">Order fulfillment, bKash/Nagad payment verification</p></div>
          <div className="p-3 bg-[#F7F9FC] border border-slate-200 rounded"><p className="font-bold text-[#10233F]">Content Manager</p><p className="text-slate-600 mt-1">Homepage CMS, services, projects, blog, leadership</p></div>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 21. ACTIVITY LOGS MODULE
// ----------------------------------------------------------------------------
export const ActivityLogsModule: React.FC<{ logs: ActivityLog[] }> = ({ logs }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-[#F7F9FC] border-b border-slate-200 text-xs text-slate-600 uppercase">
          <tr>
            <th className="px-4 py-3">Timestamp</th>
            <th className="px-4 py-3">Actor</th>
            <th className="px-4 py-3">Module</th>
            <th className="px-4 py-3">Action</th>
            <th className="px-4 py-3">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {logs.length === 0 ? (
            <tr><td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">No administrative actions logged yet.</td></tr>
          ) : (
            logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-2.5 text-xs text-slate-500">{new Date(l.createdAt).toLocaleString('en-BD')}</td>
                <td className="px-4 py-2.5 text-xs font-medium text-[#10233F]">{l.actorEmail}</td>
                <td className="px-4 py-2.5 text-xs">{l.module}</td>
                <td className="px-4 py-2.5 text-xs font-medium">{l.action}</td>
                <td className="px-4 py-2.5 text-xs text-slate-500">{l.details || l.targetId || '—'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 22. GENERAL SETTINGS (DELIVERY, PAYMENT INSTRUCTIONS & POLICIES)
// ----------------------------------------------------------------------------
export const GeneralSettingsModule: React.FC<BaseProps & { cms: SiteCmsState }> = ({
  cms,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [delivery, setDelivery] = useState(cms.delivery);
  const [payment, setPayment] = useState(cms.paymentInstructions);
  const [policies, setPolicies] = useState(cms.policies);

  useEffect(() => {
    setDelivery(cms.delivery);
    setPayment(cms.paymentInstructions);
    setPolicies(cms.policies);
  }, [cms.delivery, cms.paymentInstructions, cms.policies]);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await Promise.all([
        adminSaveCmsSection('websiteSettings', 'delivery', delivery),
        adminSaveCmsSection('websiteSettings', 'paymentInstructions', payment),
        adminSaveCmsSection('websiteSettings', 'policies', policies),
      ]);
      await onRefresh();
      onSuccess('Delivery charges, payment instructions, and policies saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-6 max-w-3xl">
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#10233F]">Bangladesh Delivery Charges (BDT)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-slate-600 mb-1">Dhaka Metro</label>
            <input type="number" min={0} value={delivery.dhakaMetroFee} onChange={(e) => setDelivery({ ...delivery, dhakaMetroFee: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Dhaka Suburbs</label>
            <input type="number" min={0} value={delivery.dhakaSuburbFee} onChange={(e) => setDelivery({ ...delivery, dhakaSuburbFee: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Outside Dhaka</label>
            <input type="number" min={0} value={delivery.outsideDhakaFee} onChange={(e) => setDelivery({ ...delivery, outsideDhakaFee: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Free Threshold</label>
            <input type="number" min={0} value={delivery.freeDeliveryThreshold} onChange={(e) => setDelivery({ ...delivery, freeDeliveryThreshold: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#10233F]">Payment Instructions (COD / bKash / Nagad)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-600 mb-1">bKash Merchant Number</label>
            <input value={payment.bkashMerchantNumber} onChange={(e) => setPayment({ ...payment, bkashMerchantNumber: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Nagad Merchant Number</label>
            <input value={payment.nagadMerchantNumber} onChange={(e) => setPayment({ ...payment, nagadMerchantNumber: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md" />
          </div>
        </div>
        <textarea rows={2} value={payment.bkashInstructions} onChange={(e) => setPayment({ ...payment, bkashInstructions: e.target.value })} placeholder="bKash Instructions" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        <textarea rows={2} value={payment.nagadInstructions} onChange={(e) => setPayment({ ...payment, nagadInstructions: e.target.value })} placeholder="Nagad Instructions" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#10233F]">Legal & Warranty Policies</h3>
        <div>
          <label className="block text-xs text-slate-600 mb-1">Privacy Policy</label>
          <textarea rows={2} value={policies.privacyPolicy} onChange={(e) => setPolicies({ ...policies, privacyPolicy: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs text-slate-600 mb-1">Terms & Conditions</label>
          <textarea rows={2} value={policies.termsConditions} onChange={(e) => setPolicies({ ...policies, termsConditions: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs text-slate-600 mb-1">Return & Refund Policy</label>
          <textarea rows={2} value={policies.returnRefundPolicy} onChange={(e) => setPolicies({ ...policies, returnRefundPolicy: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
        <div>
          <label className="block text-xs text-slate-600 mb-1">Warranty Policy</label>
          <textarea rows={2} value={policies.warrantyPolicy} onChange={(e) => setPolicies({ ...policies, warrantyPolicy: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
        </div>
      </div>

      <button type="submit" className="px-6 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]">
        Save General Settings
      </button>
    </form>
  );
};
