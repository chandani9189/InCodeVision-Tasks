import { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus, faSearch, faEye, faPen, faTrash,
  faSignOutAlt, faTimes, faCheck,
  faBold, faItalic, faUnderline, faStrikethrough,
  faListUl, faListOl, faQuoteLeft, faCode, faHeading,
} from "@fortawesome/free-solid-svg-icons";

const COLS = [
  { a: "#7C5CBF", bg: "rgba(124,92,191,0.18)", t: "#C4BDFF", i: "📘" },
  { a: "#E8645A", bg: "rgba(232,100,90,0.18)",  t: "#F0997B", i: "📙" },
  { a: "#4ECDC4", bg: "rgba(78,205,196,0.18)",  t: "#4ECDC4", i: "📗" },
  { a: "#F7C948", bg: "rgba(247,201,72,0.18)",  t: "#F7C948", i: "📒" },
  { a: "#E879A0", bg: "rgba(232,121,160,0.18)", t: "#ED93B1", i: "📓" },
  { a: "#6BC5A0", bg: "rgba(107,197,160,0.18)", t: "#6BC5A0", i: "📔" },
];

// ─── VIEWS ───────────────────────────────────────────────
// "home" | "headlines" | "reader"

export default function Home() {
  const { user, token, logout } = useAuth();
  const nav = useNavigate();

  const [notes,    setNotes]    = useState([]);
  const [search,   setSearch]   = useState("");
  const [view,     setView]     = useState("home");
  const [curNote,  setCurNote]  = useState(null);
  const [hlIdx,    setHlIdx]    = useState(0);

  // modal
  const [showModal, setShowModal] = useState(false);
  const [editId,    setEditId]    = useState(null);
  const [form,      setForm]      = useState({ title: "", desc: "", color: 0, headlines: [{ t: "", body: "" }] });

  // delete confirm
  const [delId, setDelId] = useState(null);

  // toast
  const [toast, setToast] = useState(null);

  // editor refs
  const editorRefs = useRef({});
  const initializedRefs = useRef({});

  const exec = (cmd, value = null) => {
    document.execCommand(cmd, false, value);
  };

  const ToolbarBtn = ({ icon, cmd, value, title }) => (
    <button type="button" title={title}
      onMouseDown={e => { e.preventDefault(); exec(cmd, value); }}
      className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#7C5CBF]/30 text-[#B8AEDE] hover:text-white transition text-xs">
      <FontAwesomeIcon icon={icon} />
    </button>
  );

  const api = axios.create({
    baseURL: "/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  // ── Fetch notes ──
  useEffect(() => {
    api.get("/notes").then(r => setNotes(r.data)).catch(console.error);
  }, []);

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.desc?.toLowerCase().includes(search.toLowerCase())
  );

  // ── CRUD ──
  const saveNote = async () => {
    const hls = form.headlines.filter(h => h.t.trim()).map(h => ({ title: h.t, content: h.body }));
    if (!form.title.trim() || !hls.length) {
      showToast("Title and at least one topic required", "error"); return;
    }
    try {
      if (editId) {
        const { data } = await api.put(`/notes/${editId}`, { ...form, headlines: hls });
        setNotes(prev => prev.map(n => n._id === editId ? data : n));
        showToast("Note updated ✅");
      } else {
        const { data } = await api.post("/notes", { ...form, headlines: hls });
        setNotes(prev => [data, ...prev]);
        showToast("Note added ✅");
      }
      setShowModal(false);
    } catch { showToast("Something went wrong", "error"); }
  };

  const deleteNote = async () => {
    try {
      await api.delete(`/notes/${delId}`);
      setNotes(prev => prev.filter(n => n._id !== delId));
      setDelId(null);
      showToast("Note deleted 🗑️");
    } catch { showToast("Delete failed", "error"); }
  };

  // ── Modal helpers ──
  const openAdd = () => {
    setEditId(null);
    initializedRefs.current = {};
    setForm({ title: "", desc: "", color: 0, headlines: [{ t: "", body: "" }] });
    setShowModal(true);
  };
  const openEdit = (n) => {
    setEditId(n._id);
    initializedRefs.current = {};
    setForm({ title: n.title, desc: n.desc || "", color: n.color || 0, headlines: n.headlines.map(h => ({ t: h.title || "", body: h.content || "" })) });
    setShowModal(true);
  };
  const addHl  = () => setForm(f => ({ ...f, headlines: [...f.headlines, { t: "", body: "" }] }));
  const remHl  = (i) => setForm(f => ({ ...f, headlines: f.headlines.filter((_, j) => j !== i) }));
  const updHl  = (i, field, val) => setForm(f => {
    const hls = [...f.headlines]; hls[i] = { ...hls[i], [field]: val }; return { ...f, headlines: hls };
  });

  // ── Navigation ──
  const openNote = (n) => { setCurNote(n); setView("headlines"); };
  const openReader = (i) => { setHlIdx(i); setView("reader"); };
  const navigate  = (d) => { const nx = hlIdx + d; if (nx >= 0 && nx < curNote.headlines.length) setHlIdx(nx); };

  // ─────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────

  const inpCls = "w-full bg-[#2D2845] border border-white/10 rounded-xl px-3 py-2 text-sm text-[#EDE8FF] outline-none focus:border-[#7C5CBF] placeholder-[#7A6FA8]";

  return (
    <div className="min-h-screen bg-[#1E1B2E] text-[#EDE8FF] font-sans">

      {/* ── NAVBAR ── */}
      <nav className="bg-[#16132A] border-b border-white/10 px-6 h-14 flex items-center justify-between sticky top-0 z-50">
        <div className="text-lg font-bold">📓 My<span className="text-[#7C5CBF]">Notes</span></div>
        <div className="flex items-center gap-3">
          {view === "home" && (
            <div className="flex items-center gap-2 bg-[#2D2845] border border-white/10 rounded-full px-4 py-1.5 w-52">
              <FontAwesomeIcon icon={faSearch} className="text-[#7A6FA8] text-xs" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search notes..." className="bg-transparent outline-none text-sm text-[#EDE8FF] placeholder-[#7A6FA8] w-full" />
            </div>
          )}
          {view !== "home" && (
            <button onClick={() => setView(view === "reader" ? "headlines" : "home")}
              className="text-sm text-[#B8AEDE] border border-white/10 rounded-lg px-3 py-1.5 hover:text-white">
              ← {view === "reader" ? "Headlines" : "All Notes"}
            </button>
          )}
          {user && token ? (
            <>
              <div className="flex items-center gap-2 bg-[#2D2845] rounded-full px-3 py-1.5 text-sm text-[#B8AEDE]">
                <span>{user.avatar}</span>
                <span>{user.firstName}</span>
              </div>
              <button onClick={() => { logout(); nav("/login"); }}
                className="text-[#7A6FA8] hover:text-[#E8645A] text-sm border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-1.5 transition">
                <FontAwesomeIcon icon={faSignOutAlt} /> Logout
              </button>
            </>
          ) : (
            <button onClick={() => nav("/login")}
              className="bg-[#7C5CBF] hover:bg-[#6B4CAF] text-white text-sm font-semibold px-4 py-1.5 rounded-lg flex items-center gap-1.5 transition">
              Login
            </button>
          )}
        </div>
      </nav>

      {/* ══════════════════════════════════════════════
          VIEW: HOME
      ══════════════════════════════════════════════ */}
      {view === "home" && (
        <div className="px-6 py-7">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">My Notes 📚</h1>
              <p className="text-sm text-[#7A6FA8] mt-0.5">{filtered.length} note{filtered.length !== 1 ? "s" : ""}</p>
            </div>
            <button onClick={openAdd}
              className="bg-[#7C5CBF] hover:bg-[#6B4CAF] text-white font-semibold px-4 py-2 rounded-xl flex items-center gap-2 text-sm transition">
              <FontAwesomeIcon icon={faPlus} /> New Note
            </button>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20 text-[#7A6FA8]">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-sm">No notes yet. Click <strong className="text-[#EDE8FF]">+ New Note</strong> to start!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map(n => {
                const c = COLS[n.color % COLS.length];
                return (
                  <div key={n._id} className="bg-[#252238] border border-white/10 rounded-2xl p-5 relative overflow-hidden hover:border-[#7C5CBF] hover:-translate-y-0.5 transition-all">
                    <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl" style={{ background: c.a }} />
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 cursor-pointer" style={{ background: c.bg }} onClick={() => openNote(n)}>{c.i}</div>
                    <div className="font-semibold text-sm mb-1 cursor-pointer hover:text-[#C4BDFF]" onClick={() => openNote(n)}>{n.title}</div>
                    <div className="text-xs text-[#7A6FA8] mb-3">{n.headlines.length} topics · {n.desc}</div>
                    <div className="flex flex-col gap-1 mb-4 cursor-pointer" onClick={() => openNote(n)}>
                      {n.headlines.slice(0, 3).map((h, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs text-[#B8AEDE]">
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c.a }} />
                          {h.title}
                        </div>
                      ))}
                      {n.headlines.length > 3 && <div className="text-xs text-[#7A6FA8] pl-3">+{n.headlines.length - 3} more</div>}
                    </div>
                    <div className="flex gap-2 pt-3 border-t border-white/10">
                      <button onClick={() => openNote(n)} className="flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 bg-[#7C5CBF]/15 text-[#AFA9EC] hover:bg-[#7C5CBF]/30 transition">
                        <FontAwesomeIcon icon={faEye} /> View
                      </button>
                      <button onClick={() => openEdit(n)} className="flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 bg-yellow-400/10 text-yellow-300 hover:bg-yellow-400/20 transition">
                        <FontAwesomeIcon icon={faPen} /> Edit
                      </button>
                      <button onClick={() => setDelId(n._id)} className="flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition">
                        <FontAwesomeIcon icon={faTrash} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════
          VIEW: HEADLINES
      ══════════════════════════════════════════════ */}
      {view === "headlines" && curNote && (() => {
        const c = COLS[curNote.color % COLS.length];
        return (
          <div className="px-6 py-7 max-w-2xl">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3" style={{ background: c.bg }}>{c.i}</div>
            <h2 className="text-xl font-bold mb-1">{curNote.title}</h2>
            <p className="text-xs text-[#7A6FA8] mb-6">{curNote.headlines.length} topics · {curNote.desc}</p>
            <div className="flex flex-col gap-3">
              {curNote.headlines.map((h, i) => (
                <div key={i} onClick={() => openReader(i)}
                  className="bg-[#252238] border border-white/10 rounded-xl px-5 py-4 flex items-center gap-4 cursor-pointer hover:border-[#7C5CBF] hover:bg-[#2D2845] transition">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: c.bg, color: c.t }}>
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="flex-1 font-medium text-sm">{h.title}</div>
                  <span className="text-[#7A6FA8]">›</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ══════════════════════════════════════════════
          VIEW: READER
      ══════════════════════════════════════════════ */}
      {view === "reader" && curNote && (() => {
        const c   = COLS[curNote.color % COLS.length];
        const h   = curNote.headlines[hlIdx];
        const tot = curNote.headlines.length;
        return (
          <div className="flex" style={{ height: "calc(100vh - 56px)" }}>

            {/* Sidebar */}
            <div className="w-56 bg-[#252238] border-r border-white/10 overflow-y-auto flex-shrink-0">
              <div className="px-4 py-3 border-b border-white/10">
                <div className="text-xs font-semibold text-[#EDE8FF]">{c.i} {curNote.title}</div>
                <div className="text-xs text-[#4ECDC4] mt-0.5">{hlIdx + 1} of {tot} topics</div>
              </div>
              {curNote.headlines.map((hh, i) => (
                <div key={i} onClick={() => setHlIdx(i)}
                  className={`px-4 py-2.5 flex gap-2.5 cursor-pointer border-l-2 transition
                    ${i === hlIdx ? "bg-[#7C5CBF]/15 border-[#7C5CBF]" : "border-transparent hover:bg-white/5"}`}>
                  <div className="w-5 h-5 rounded bg-[#7C5CBF]/20 text-[#AFA9EC] text-[9px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <span className={`text-xs leading-relaxed ${i === hlIdx ? "text-[#EDE8FF]" : "text-[#B8AEDE]"}`}>{hh.title}</span>
                </div>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Topbar */}
              <div className="bg-[#16132A] border-b border-white/10 px-5 py-2.5 flex items-center justify-between flex-shrink-0">
                <span className="text-xs text-[#7A6FA8]">{hlIdx + 1} / {tot}</span>
                <div className="flex gap-2">
                  <button disabled={hlIdx === 0} onClick={() => navigate(-1)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-[#B8AEDE] bg-[#2D2845] disabled:opacity-30 hover:text-white transition">
                    ‹ Prev
                  </button>
                  <button disabled={hlIdx === tot - 1} onClick={() => navigate(1)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-[#7C5CBF] text-white disabled:opacity-30 hover:bg-[#6B4CAF] transition">
                    Next ›
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-8 py-7">
                <h2 className="text-2xl font-bold mb-2">{h.title}</h2>
                <span className="inline-block text-xs px-3 py-1 rounded-full mb-5 font-medium" style={{ background: c.bg, color: c.t }}>
                  {c.i} {curNote.title} · Topic {hlIdx + 1}
                </span>
                <hr className="border-white/10 mb-5" />
                <div className="text-sm text-[#EDE8FF] leading-relaxed prose-content"
                  dangerouslySetInnerHTML={{ __html: h.content || "<p class='text-[#7A6FA8]'>No content added.</p>" }} />
                <div className="flex justify-between mt-10 pt-5 border-t border-white/10">
                  {hlIdx > 0
                    ? <button onClick={() => navigate(-1)} className="text-xs px-4 py-2 rounded-lg border border-white/10 text-[#B8AEDE] bg-[#2D2845] hover:text-white transition">
                        ‹ {curNote.headlines[hlIdx - 1].title}
                      </button>
                    : <span />}
                  {hlIdx < tot - 1
                    ? <button onClick={() => navigate(1)} className="text-xs px-4 py-2 rounded-lg bg-[#7C5CBF] text-white hover:bg-[#6B4CAF] transition">
                        {curNote.headlines[hlIdx + 1].title} ›
                      </button>
                    : <span />}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══════════════════════════════════════════════
          ADD / EDIT MODAL
      ══════════════════════════════════════════════ */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#252238] border border-white/10 rounded-2xl p-7 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold">{editId ? "✏️ Edit Note" : "📝 New Note"}</h3>
              <button onClick={() => setShowModal(false)} className="text-[#7A6FA8] hover:text-white">
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <input placeholder="Note title *" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className={inpCls} />
              <input placeholder="Short description" value={form.desc} onChange={e => setForm({...form, desc: e.target.value})} className={inpCls} />

              {/* Color picker */}
              <div>
                <p className="text-xs text-[#7A6FA8] mb-2">Color theme</p>
                <div className="flex gap-2">
                  {COLS.map((c, i) => (
                    <button key={i} type="button" onClick={() => setForm({...form, color: i})}
                      className={`w-7 h-7 rounded-full border-2 transition-all text-sm flex items-center justify-center
                        ${form.color === i ? "border-white scale-110" : "border-transparent"}`}
                      style={{ background: c.a }}>
                    </button>
                  ))}
                </div>
              </div>

              {/* Headlines */}
              <div>
                <p className="text-xs text-[#7A6FA8] mb-2">Topics / Headlines *</p>
                <div className="flex flex-col gap-3">
                  {form.headlines.map((h, i) => (
                    <div key={i} className="bg-[#2D2845] border border-white/10 rounded-xl p-3 relative">
                      <div className="text-xs text-[#4ECDC4] font-semibold mb-2">Topic {i + 1}</div>
                      {form.headlines.length > 1 && (
                        <button onClick={() => remHl(i)} className="absolute top-2.5 right-2.5 text-red-400 hover:text-red-300 text-xs">
                          <FontAwesomeIcon icon={faTimes} />
                        </button>
                      )}
                      <input placeholder="Headline title" value={h.t} onChange={e => updHl(i, "t", e.target.value)} className={`${inpCls} mb-2`} />

                      {/* Formatting Toolbar */}
                      <div className="flex flex-wrap gap-0.5 bg-[#1E1B2E] border border-white/10 rounded-t-lg px-2 py-1.5 border-b-0">
                        <ToolbarBtn icon={faBold}          cmd="bold"          title="Bold" />
                        <ToolbarBtn icon={faItalic}        cmd="italic"        title="Italic" />
                        <ToolbarBtn icon={faUnderline}     cmd="underline"     title="Underline" />
                        <ToolbarBtn icon={faStrikethrough} cmd="strikeThrough" title="Strikethrough" />
                        <div className="w-px bg-white/10 mx-1" />
                        <ToolbarBtn icon={faHeading}  cmd="formatBlock" value="h3"   title="Heading" />
                        <ToolbarBtn icon={faListUl}   cmd="insertUnorderedList"      title="Bullet List" />
                        <ToolbarBtn icon={faListOl}   cmd="insertOrderedList"        title="Numbered List" />
                        <ToolbarBtn icon={faQuoteLeft} cmd="formatBlock" value="blockquote" title="Quote" />
                        <ToolbarBtn icon={faCode}     cmd="formatBlock" value="pre"  title="Code Block" />
                      </div>

                      {/* Rich Text Editor */}
                      <div
                        ref={el => {
                          if (el && !initializedRefs.current[i]) {
                            el.innerHTML = h.body || "";
                            initializedRefs.current[i] = true;
                          }
                          editorRefs.current[i] = el;
                        }}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={e => updHl(i, "body", e.currentTarget.innerHTML)}
                        data-placeholder="Write content here..."
                        className="min-h-[100px] bg-[#2D2845] border border-white/10 rounded-b-lg px-3 py-2.5 text-sm text-[#EDE8FF] outline-none focus:border-[#7C5CBF] leading-relaxed editor-content"
                      />
                    </div>
                  ))}
                </div>
                <button onClick={addHl} className="w-full mt-2 py-2 border border-dashed border-[#7C5CBF]/50 text-[#AFA9EC] rounded-xl text-sm hover:bg-[#7C5CBF]/10 transition">
                  + Add Topic
                </button>
              </div>

              <div className="flex gap-3 mt-1">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-[#B8AEDE] bg-[#2D2845] text-sm hover:text-white transition">Cancel</button>
                <button onClick={saveNote} className="flex-1 py-2.5 rounded-xl bg-[#7C5CBF] hover:bg-[#6B4CAF] text-white font-semibold text-sm transition flex items-center justify-center gap-2">
                  <FontAwesomeIcon icon={faCheck} /> {editId ? "Update" : "Save Note"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          DELETE MODAL
      ══════════════════════════════════════════════ */}
      {delId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#252238] border border-white/10 rounded-2xl p-8 w-full max-w-sm text-center shadow-2xl">
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className="text-lg font-bold mb-2">Delete this note?</h3>
            <p className="text-sm text-[#7A6FA8] mb-6">
              "{notes.find(n => n._id === delId)?.title}" will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDelId(null)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-[#B8AEDE] bg-[#2D2845] text-sm hover:text-white transition">Cancel</button>
              <button onClick={deleteNote} className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition">
                <FontAwesomeIcon icon={faTrash} className="mr-1.5" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl text-sm font-medium shadow-xl border transition-all
          ${toast.type === "error"
            ? "bg-[#2D2845] border-red-500/50 text-red-300"
            : "bg-[#2D2845] border-[#6BC5A0]/50 text-[#6BC5A0]"}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}