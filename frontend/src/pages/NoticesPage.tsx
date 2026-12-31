
import { useEffect, useMemo, useState } from 'react';

type Notice = {
  id: string;
  title: string;
  description: string;
  audience: string;
  publishDate: string;
  expiryDate: string;
  status: 'Published' | 'Draft';
};

const KEY = 'school_demo_notices_v1';

function loadNotices(): Notice[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>(loadNotices);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [audience, setAudience] = useState('Everyone');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [expiryDate, setExpiryDate] = useState('');

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(notices));
  }, [notices]);

  const filtered = useMemo(() => notices.filter(n =>
    (filter === 'All' || n.status === filter) &&
    `${n.title} ${n.description} ${n.audience}`.toLowerCase().includes(search.toLowerCase())
  ), [notices, filter, search]);

  function resetForm() {
    setTitle('');
    setDescription('');
    setAudience('Everyone');
    setPublishDate(new Date().toISOString().slice(0, 10));
    setExpiryDate('');
    setEditing(null);
    setShowForm(false);
  }

  function saveNotice(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    if (editing) {
      setNotices(items => items.map(n => n.id === editing
        ? { ...n, title: title.trim(), description: description.trim(), audience, publishDate, expiryDate }
        : n));
    } else {
      setNotices(items => [{
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        audience,
        publishDate,
        expiryDate,
        status: 'Draft'
      }, ...items]);
    }
    resetForm();
  }

  function editNotice(n: Notice) {
    setEditing(n.id);
    setTitle(n.title);
    setDescription(n.description);
    setAudience(n.audience);
    setPublishDate(n.publishDate);
    setExpiryDate(n.expiryDate);
    setShowForm(true);
  }

  function toggleStatus(n: Notice) {
    setNotices(items => items.map(item => item.id === n.id
      ? { ...item, status: item.status === 'Published' ? 'Draft' : 'Published' }
      : item));
  }

  const published = notices.filter(n => n.status === 'Published').length;
  const drafts = notices.length - published;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500 mb-1">School management / Communication</p>
          <h1 className="text-2xl font-semibold text-gray-900">Notices & Announcements</h1>
          <p className="text-sm text-gray-500 mt-1">Create and manage school-wide announcements.</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium">
          + Create notice
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          ['Total notices', notices.length],
          ['Published', published],
          ['Drafts', drafts]
        ].map(([label, value]) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-semibold text-gray-900 mt-2">{value}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <form onSubmit={saveNotice} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">{editing ? 'Edit notice' : 'Create notice'}</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notice title</label>
            <input required value={title} onChange={e => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm" placeholder="Enter notice title" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea required rows={4} value={description} onChange={e => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm" placeholder="Write announcement details..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Audience</label>
              <select value={audience} onChange={e => setAudience(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm">
                {['Everyone', 'Students', 'Teachers', 'Parents'].map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Publish date</label>
              <input type="date" value={publishDate} onChange={e => setPublishDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry date</label>
              <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={resetForm} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
            <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">{editing ? 'Save changes' : 'Save as draft'}</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search notices..." className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full sm:max-w-xs" />
          <select value={filter} onChange={e => setFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {['All', 'Published', 'Draft'].map(x => <option key={x}>{x}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="py-14 text-center">
            <h3 className="font-medium text-gray-900">No notices found</h3>
            <p className="text-sm text-gray-500 mt-1">Create a notice to share an announcement.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map(n => (
              <div key={n.id} className="p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900">{n.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${n.status === 'Published' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{n.status}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">{n.description}</p>
                  <p className="text-xs text-gray-500 mt-3">
                    Audience: {n.audience} · Publish: {n.publishDate || 'Not set'}
                    {n.expiryDate ? ` · Expires: ${n.expiryDate}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button onClick={() => editNotice(n)} className="text-sm text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => toggleStatus(n)} className="text-sm text-gray-700 hover:underline">
                    {n.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button onClick={() => { if (window.confirm('Delete this notice?')) setNotices(items => items.filter(x => x.id !== n.id)); }}
                    className="text-sm text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-500">
          Showing {filtered.length} of {notices.length} notices · Demo data stored in this browser
        </div>
      </div>
    </div>
  );
}
