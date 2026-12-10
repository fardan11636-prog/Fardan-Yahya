import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
import { Search, Plus, MapPin, Clock3, Package, X, ArrowUpRight, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

const categories = ["Electronics", "ID / Cards", "Books", "Keys", "Clothing", "Bags", "Other"];

function App() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [connected, setConnected] = useState(Boolean(supabase));
  const [form, setForm] = useState({ title: "", description: "", category: "Other", location: "", contact: "" });

  async function loadItems() {
    if (!supabase) { setLoading(false); setConnected(false); return; }
    setLoading(true);
    const { data, error } = await supabase.from("lost_items").select("*").order("created_at", { ascending: false });
    if (error) setNotice(error.message);
    else setItems(data || []);
    setLoading(false);
    setConnected(!error);
  }

  useEffect(() => { loadItems(); }, []);

  const visible = useMemo(() => items.filter(item => {
    const matchesQuery = [item.title, item.description, item.location, item.category].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "all" || item.status === filter;
    return matchesQuery && matchesFilter;
  }), [items, query, filter]);

  async function submitItem(e) {
    e.preventDefault();
    if (!supabase) { setNotice("Add your Supabase environment variables first."); return; }
    setSaving(true);
    const { error } = await supabase.from("lost_items").insert([{ ...form, status: "lost" }]);
    setSaving(false);
    if (error) { setNotice(error.message); return; }
    setForm({ title: "", description: "", category: "Other", location: "", contact: "" });
    setShowForm(false);
    setNotice("Your report is live. Thanks for helping the campus community.");
    loadItems();
  }

  async function markFound(id) {
    const { error } = await supabase.from("lost_items").update({ status: "found" }).eq("id", id);
    if (error) setNotice(error.message);
    else { setNotice("Item status updated."); loadItems(); }
  }

  const timeAgo = (value) => {
    const mins = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
    if (mins < 60) return mins + "m ago";
    if (mins < 1440) return Math.floor(mins / 60) + "h ago";
    return Math.floor(mins / 1440) + "d ago";
  };

  return <main className="shell">
    <nav className="nav">
      <a className="brand" href="#"><span className="brand-mark">f</span><span>found<span className="brand-u">u.</span></span></a>
      <div className="nav-right"><span className={connected ? "connection online" : "connection"}><i />{connected ? "Supabase connected" : "Setup required"}</span><button className="nav-cta" onClick={() => setShowForm(true)}><Plus size={16}/> Report an item</button></div>
    </nav>

    <section className="hero">
      <div className="eyebrow"><span className="eyebrow-line"/> UET PESHAWAR · CAMPUS COMMUNITY</div>
      <h1>Lost something?<br/><em>Let’s bring it back.</em></h1>
      <p className="hero-copy">A little help goes a long way. Report missing belongings or help someone reconnect with theirs.</p>
      <div className="hero-bottom"><div className="stat"><strong>{items.length.toString().padStart(2, "0")}</strong><span>community reports</span></div><div className="stat-divider"/><div className="stat"><strong>{items.filter(x => x.status === "found").length.toString().padStart(2, "0")}</strong><span>items found</span></div><div className="hero-note"><span className="pulse"/> A better campus starts with us.</div></div>
    </section>

    <section className="board">
      <div className="board-head"><div><div className="section-kicker">THE COMMUNITY BOARD</div><h2>Find what’s missing.</h2></div><button className="refresh" onClick={loadItems} title="Refresh"><RefreshCw size={16}/></button></div>
      <div className="toolbar"><div className="search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search items, places, categories..." /></div><div className="filters">{[["all","All"],["lost","Lost"],["found","Found"]].map(([key,label]) => <button key={key} className={filter === key ? "filter active" : "filter"} onClick={() => setFilter(key)}>{label}</button>)}</div></div>

      {notice && <div className="notice"><AlertCircle size={16}/><span>{notice}</span><button onClick={() => setNotice("")}><X size={14}/></button></div>}
      {loading ? <div className="empty"><RefreshCw className="spin" size={22}/><p>Loading the board...</p></div> :
        visible.length ? <div className="items-grid">{visible.map(item => <article className="item" key={item.id}>
          <div className="item-top"><span className="category">{item.category}</span><span className={item.status === "found" ? "status found" : "status lost"}>{item.status === "found" ? "Found" : "Still missing"}</span></div>
          <h3>{item.title}</h3><p className="description">{item.description}</p>
          <div className="item-meta"><span><MapPin size={14}/>{item.location}</span><span><Clock3 size={14}/>{timeAgo(item.created_at)}</span></div>
          <div className="item-footer"><div className="contact"><span>CONTACT</span><strong>{item.contact}</strong></div>{item.status === "lost" && <button className="found-btn" onClick={() => markFound(item.id)}>Mark found <ArrowUpRight size={14}/></button>} {item.status === "found" && <span className="resolved"><CheckCircle2 size={15}/> Resolved</span>}</div>
        </article>)}</div> :
        <div className="empty"><div className="empty-icon"><Package size={24}/></div><h3>{query || filter !== "all" ? "No matching reports" : "The board is clear."}</h3><p>{query || filter !== "all" ? "Try another search or filter." : "Be the first to post a lost or found item."}</p><button className="text-action" onClick={() => setShowForm(true)}>Post a report <ArrowUpRight size={15}/></button></div>}
    </section>

    <footer><span>foundu<span className="brand-u">.</span> <small>MADE FOR THE UET COMMUNITY</small></span><span>Look out for each other. © 2026</span></footer>

    {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><form className="modal" onSubmit={submitItem}>
      <div className="modal-head"><div><div className="section-kicker">HELP THE COMMUNITY</div><h2>Post a report.</h2></div><button type="button" className="close" onClick={() => setShowForm(false)}><X size={19}/></button></div>
      <label>What did you lose or find?<input required minLength="3" maxLength="80" placeholder="e.g. Black wireless earbuds" value={form.title} onChange={e => setForm({...form,title:e.target.value})}/></label>
      <label>Tell us a little more<textarea required minLength="5" maxLength="500" placeholder="Add identifying details..." value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></label>
      <div className="form-row"><label>Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label>Where was it last seen?<input required placeholder="e.g. CS Department" value={form.location} onChange={e => setForm({...form,location:e.target.value})}/></label></div>
      <label>How can someone reach you?<input required placeholder="Phone, email or social handle" value={form.contact} onChange={e => setForm({...form,contact:e.target.value})}/></label>
      <button className="submit" disabled={saving}>{saving ? "Publishing..." : "Publish report"} <ArrowUpRight size={17}/></button>
      <p className="privacy-note">Only share contact details you’re comfortable making public.</p>
    </form></div>}
  </main>;
}
export default App;