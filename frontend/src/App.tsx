import { useState, useEffect, useCallback } from "react";
import {
  getBooks, createBook, updateBook, deleteBook,
  getAuthors, createAuthor, updateAuthor, deleteAuthor,
  getLibraries, createLibrary, updateLibrary, deleteLibrary,
  getMembers, createMember, updateMember, deleteMember,
  getBorrows, createBorrow, updateBorrow, deleteBorrow,
} from "./api";

// ── Types ─────────────────────────────────────────────────────────────────────
interface Field {
  key: string;
  label: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
}

interface DisplayField {
  key: string;
  label: string;
}

interface CrudSectionProps {
  title: string;
  fields: Field[];
  fetchAll: () => Promise<{ data: Record<string, unknown>[] }>;
  onCreate: (data: Record<string, unknown>) => Promise<unknown>;
  onUpdate: (id: unknown, data: Record<string, unknown>) => Promise<unknown>;
  onDelete: (id: unknown) => Promise<unknown>;
  idField: string;
  displayFields: DisplayField[];
  onCountChange?: (n: number) => void;
}

interface DashboardProps {
  counts: Record<string, number>;
  onNavigate: (section: string) => void;
}

interface FlashMsg {
  ok: boolean;
  text: string;
}

// ── Empty state quotes ────────────────────────────────────────────────────────
const EMPTY_QUOTES: Record<string, string> = {
  Libraries: "Every library is a quiet universe, waiting to be explored.",
  Authors:   "Behind every great book is a voice worth remembering.",
  Books:     "A room without books is like a body without a soul.",
  Members:   "Readers are the lifeblood of every library.",
  Borrows:   "Books are meant to be borrowed, read, and returned with care.",
};

// ── CRUD Section ──────────────────────────────────────────────────────────────
function CrudSection({
  title, fields, fetchAll, onCreate, onUpdate,
  onDelete, idField, displayFields, onCountChange,
}: CrudSectionProps) {
  const [items, setItems]           = useState<Record<string, unknown>[]>([]);
  const [form, setForm]             = useState<Record<string, unknown>>({});
 const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading]       = useState(false);
  const [fetching, setFetching]     = useState(true);
  const [msg, setMsg]               = useState<FlashMsg | null>(null);

  const load = useCallback(async () => {
    setFetching(true);
    try {
      const res = await fetchAll();
      setItems(res.data);
      onCountChange?.(res.data.length);
    } catch {
      setMsg({ ok: false, text: "Failed to load records." });
    }
    setFetching(false);
  }, [fetchAll]);

  useEffect(() => { load(); }, [load]);

  const flash = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    setTimeout(() => setMsg(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) { await onUpdate(editingId, form); flash(true, "Record updated."); }
      else           { await onCreate(form);            flash(true, "Record created."); }
      setForm({});
      setEditingId(null);
      load();
    } catch {
      flash(false, "Could not save — please check your input.");
    }
    setLoading(false);
  };

  const handleEdit = (item: Record<string, unknown>) => {
    setEditingId(item[idField] as number);
    const f: Record<string, unknown> = {};
    fields.forEach(field => { f[field.key] = item[field.key] ?? ""; });
    setForm(f);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: unknown) => {
    if (!window.confirm("Delete this record?")) return;
    try { await onDelete(id); flash(true, "Record deleted."); load(); }
    catch { flash(false, "Could not delete this record."); }
  };

  return (
    <div>
      {/* Section heading */}
      <div className="flex items-baseline gap-4 mb-7 pb-4 border-b border-[#d9c9b0]">
        <h2 className="font-garamond text-3xl font-medium text-[#2a1a0e] tracking-tight">{title}</h2>
        <span className="text-xs uppercase tracking-widest text-[#c4aa8a]">
          {items.length} {items.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {/* Flash */}
      {msg && (
        <div className={`flex items-center gap-2 px-4 py-2.5 mb-5 rounded text-sm border ${
          msg.ok
            ? "bg-green-50 border-green-200 text-green-800"
            : "bg-red-50 border-red-200 text-red-800"
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${msg.ok ? "bg-green-500" : "bg-red-500"}`} />
          {msg.text}
        </div>
      )}

      {/* Form */}
      <div className="bg-[#fdf8f0] border border-[#d9c9b0] rounded-md px-7 py-6 mb-2 shadow-sm">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-5 h-px bg-[#6b3a2a]" />
          <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#8b5a3a]">
            {editingId ? `Editing — ID ${String(editingId)}` : `New ${title.slice(0, -1)}`}
          </span>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
            {fields.map(field => (
              <div key={field.key}>
                <label className="block text-[10px] font-medium uppercase tracking-[0.1em] text-[#9a7a5a] mb-1.5">
                  {field.label}
                  {field.required && <span className="text-[#b09070] ml-0.5">*</span>}
                </label>
                <input
                  type={field.type || "text"}
                  placeholder={field.placeholder || ""}
                  value={String(form[field.key] ?? "")}
                  onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  required={field.required}
                  className="w-full bg-[#fffaf2] border border-[#d9c9b0] border-l-2 border-l-transparent focus:border-l-[#6b3a2a] rounded-sm px-3 py-2 text-sm font-light text-[#2a1a0e] placeholder-[#c4aa8a] outline-none transition-colors focus:bg-white focus:border-[#c4aa8a]"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2.5">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#6b3a2a] hover:bg-[#5a2e1e] disabled:opacity-40 text-[#fdf6ee] text-sm px-5 py-2 rounded-sm tracking-wide transition-colors"
            >
              {loading ? "Saving..." : editingId ? "Save Changes" : "Create"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => { setForm({}); setEditingId(null); }}
                className="text-sm px-4 py-2 rounded-sm border border-[#d9c9b0] text-[#9a7a5a] hover:text-[#2a1a0e] hover:border-[#9a7a5a] transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Ornament */}
      <div className="flex items-center gap-3 my-5 text-[#c4aa8a]">
        <div className="flex-1 h-px bg-[#e8ddd0]" />
        <span className="font-garamond text-base">&#8767;</span>
        <div className="flex-1 h-px bg-[#e8ddd0]" />
      </div>

      {/* Table */}
      <div className="bg-[#fdf8f0] border border-[#d9c9b0] rounded-md overflow-hidden shadow-sm">
        {fetching ? (
          <div className="py-16 text-center font-garamond italic text-[#c4aa8a] text-lg">Loading...</div>
        ) : items.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="font-garamond italic text-[#c4aa8a] text-lg leading-relaxed max-w-xs mx-auto">
              {EMPTY_QUOTES[title]}
            </p>
            <p className="text-xs text-[#c4aa8a] tracking-wide mt-4">No entries yet — add one above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#d9c9b0] bg-[#f4ede0]">
                  <th className="text-left px-4 py-3 text-[10px] font-medium tracking-widest text-[#9a7a5a] w-10"
                    style={{ fontVariant: "small-caps" }}>#</th>
                  {displayFields.map(f => (
                    <th key={f.key}
                      className="text-left px-4 py-3 text-[10px] font-medium tracking-widest text-[#9a7a5a]"
                      style={{ fontVariant: "small-caps" }}>
                      {f.label}
                    </th>
                  ))}
                  <th className="text-left px-4 py-3 text-[10px] font-medium tracking-widest text-[#9a7a5a] w-32"
                    style={{ fontVariant: "small-caps" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={String(item[idField])}
                    className={`border-b border-[#ede3d2]/50 last:border-0 transition-colors hover:bg-[#ede3d2]/30 ${
                      idx % 2 === 1 ? "bg-[#f9f2e4]/40" : ""
                    }`}>
                    <td className="px-4 py-3 font-garamond italic text-[#c4aa8a] text-xs">{idx + 1}</td>
                    {displayFields.map(f => (
                      <td key={f.key} className="px-4 py-3 font-light text-[#2a1a0e]">
                        {item[f.key] != null
                          ? String(item[f.key])
                          : <span className="text-[#c4aa8a] italic text-xs">—</span>}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-xs px-3 py-1 border border-[#d9c9b0] rounded-sm text-[#9a7a5a] hover:border-[#6b3a2a] hover:text-[#6b3a2a] transition-colors"
                        >Edit</button>
                        <button
                          onClick={() => handleDelete(item[idField])}
                          className="text-xs px-3 py-1 border border-[#e8ddd0] rounded-sm text-[#c4aa8a] hover:border-red-300 hover:text-red-600 transition-colors"
                        >Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ counts, onNavigate }: DashboardProps) {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  const sections = ["Libraries", "Authors", "Books", "Members", "Borrows"];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-garamond text-4xl font-medium text-[#2a1a0e] leading-tight tracking-tight">
          Good day,<br />welcome back.
        </h1>
        <p className="text-xs text-[#c4aa8a] tracking-widest mt-2 uppercase">{today}</p>
      </div>

      <div className="flex items-center gap-3 my-7 text-[#c4aa8a]">
        <div className="flex-1 h-px bg-[#d9c9b0]" />
        <span className="font-garamond text-base">&#10022;</span>
        <div className="flex-1 h-px bg-[#d9c9b0]" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {sections.map(s => (
          <button
            key={s}
            onClick={() => onNavigate(s)}
            className="bg-[#fdf8f0] border border-[#d9c9b0] rounded-md px-5 py-5 text-left group hover:border-[#6b3a2a] hover:shadow-md transition-all relative overflow-hidden"
          >
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6b3a2a] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            <div className="font-garamond text-4xl font-normal text-[#6b3a2a] leading-none mb-2">
              {counts[s] ?? "0"}
            </div>
            <div className="text-[10px] font-medium uppercase tracking-widest text-[#9a7a5a]">{s}</div>
          </button>
        ))}
      </div>

      <div className="bg-[#fdf8f0] border border-[#d9c9b0] border-l-[3px] border-l-[#6b3a2a] rounded-r-md px-7 py-6">
        <p className="font-garamond italic text-xl text-[#5a3a20] leading-relaxed">
          "A library is not a luxury but one of the necessities of life."
        </p>
        <cite className="block text-xs not-italic text-[#c4aa8a] tracking-widest uppercase mt-3">
          — Henry Ward Beecher
        </cite>
      </div>
    </div>
  );
}

// ── Nav ───────────────────────────────────────────────────────────────────────
const NAV = ["Dashboard", "Libraries", "Authors", "Books", "Members", "Borrows"];

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState("Dashboard");
  const [counts, setCounts] = useState<Record<string, number>>({});

  const updateCount = (section: string, n: number) =>
    setCounts(c => ({ ...c, [section]: n }));

  // ── Fetch all counts on first load so dashboard shows correct numbers ──────
  useEffect(() => {
    const fetchAllCounts = async () => {
      try {
        const [libs, authors, books, members, borrows] = await Promise.all([
          getLibraries(),
          getAuthors(),
          getBooks(),
          getMembers(),
          getBorrows(),
        ]);
        setCounts({
          Libraries: libs.data.length,
          Authors:   authors.data.length,
          Books:     books.data.length,
          Members:   members.data.length,
          Borrows:   borrows.data.length,
        });
      } catch {
        // silently fail — counts will update when sections are visited
      }
    };
    fetchAllCounts();
  }, []);

  const sectionProps: Record<string, CrudSectionProps> = {
    Libraries: {
      title: "Libraries", idField: "library_id",
      fields: [{ key: "library_name", label: "Library Name", required: true, placeholder: "e.g. Central City Library" }],
      displayFields: [{ key: "library_name", label: "Library Name" }],
      fetchAll: getLibraries, onCreate: createLibrary, onUpdate: updateLibrary, onDelete: deleteLibrary,
    },
    Authors: {
      title: "Authors", idField: "author_id",
      fields: [{ key: "author_name", label: "Author Name", required: true, placeholder: "e.g. José Rizal" }],
      displayFields: [{ key: "author_name", label: "Author Name" }],
      fetchAll: getAuthors, onCreate: createAuthor, onUpdate: updateAuthor, onDelete: deleteAuthor,
    },
    Books: {
      title: "Books", idField: "book_id",
      fields: [
        { key: "title",   label: "Title",      required: true, placeholder: "e.g. Noli Me Tangere" },
        { key: "author",  label: "Author ID",  required: true, type: "number", placeholder: "1" },
        { key: "library", label: "Library ID", required: true, type: "number", placeholder: "1" },
      ],
      displayFields: [
        { key: "title",        label: "Title" },
        { key: "author_name",  label: "Author" },
        { key: "library_name", label: "Library" },
      ],
      fetchAll: getBooks, onCreate: createBook, onUpdate: updateBook, onDelete: deleteBook,
    },
    Members: {
      title: "Members", idField: "member_id",
      fields: [{ key: "member_name", label: "Member Name", required: true, placeholder: "e.g. Juan dela Cruz" }],
      displayFields: [{ key: "member_name", label: "Member Name" }],
      fetchAll: getMembers, onCreate: createMember, onUpdate: updateMember, onDelete: deleteMember,
    },
    Borrows: {
      title: "Borrows", idField: "borrow_id",
      fields: [
        { key: "member",      label: "Member ID",   required: true, type: "number", placeholder: "1" },
        { key: "book",        label: "Book ID",     required: true, type: "number", placeholder: "1" },
        { key: "borrow_date", label: "Borrow Date", required: true, type: "date" },
        { key: "return_date", label: "Return Date", type: "date" },
      ],
      displayFields: [
        { key: "member_name", label: "Member" },
        { key: "book_title",  label: "Book" },
        { key: "borrow_date", label: "Borrowed" },
        { key: "return_date", label: "Returns" },
      ],
      fetchAll: getBorrows, onCreate: createBorrow, onUpdate: updateBorrow, onDelete: deleteBorrow,
    },
  };

  return (
    <div className="flex min-h-screen bg-[#f4ede0]">

      {/* Sidebar */}
      <aside className="w-52 flex-shrink-0 bg-[#fdf8f0] border-r border-[#d9c9b0] flex flex-col sticky top-0 h-screen overflow-y-auto">
        <div className="px-6 pt-8 pb-6 border-b border-[#e8ddd0]">
          <div className="font-garamond text-[17px] font-medium text-[#2a1a0e] leading-snug">
            Library<br />Management
          </div>
          <div className="text-[10px] uppercase tracking-[0.12em] text-[#c4aa8a] mt-1.5">System</div>
        </div>

        <nav className="flex-1 py-4">
          <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#c4aa8a] px-6 mb-2 mt-2">
            Navigation
          </div>
          {NAV.map(item => (
            <button
              key={item}
              onClick={() => setActive(item)}
              className={`w-full flex items-center justify-between px-6 py-2.5 text-sm text-left transition-colors relative
                ${active === item
                  ? "text-[#6b3a2a] font-medium bg-[#6b3a2a]/[0.06]"
                  : "text-[#9a7a5a] font-light hover:text-[#2a1a0e] hover:bg-[#d9c9b0]/20"
                }`}
            >
              {active === item && (
                <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#6b3a2a] rounded-r" />
              )}
              <span>{item}</span>
              {item !== "Dashboard" && counts[item] != null && (
                <span className="font-garamond italic text-[#c4aa8a] text-xs">{counts[item]}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="px-6 py-4 border-t border-[#e8ddd0] font-garamond italic text-[11px] text-[#c4aa8a] leading-relaxed">
          Django REST Framework<br />& React
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="sticky top-0 z-10 bg-[#f4ede0]/90 backdrop-blur border-b border-[#e8ddd0] px-10 py-3.5 flex items-center gap-2 text-xs text-[#c4aa8a] tracking-wide">
          <span>Library</span>
          <span className="text-[#d9c9b0]">/</span>
          <span className="text-[#5a3a20]">{active}</span>
        </div>

        <main className="flex-1 px-10 pt-11 pb-20">
          {active === "Dashboard" && (
            <Dashboard counts={counts} onNavigate={setActive} />
          )}
          {active !== "Dashboard" && sectionProps[active] && (
            <CrudSection
              key={active}
              {...sectionProps[active]}
              onCountChange={n => updateCount(active, n)}
            />
          )}
        </main>
      </div>
    </div>
  );
}