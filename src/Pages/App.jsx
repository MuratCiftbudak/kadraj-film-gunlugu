import { useEffect, useMemo, useState } from 'react';
import { Film, Plus, Search, LayoutGrid, Bookmark, Heart, Clapperboard, SlidersHorizontal, X, ChevronDown, Sparkles, ArrowUpRight, Menu } from 'lucide-react';
import { starterFilms, starterGroups } from '../Interfaces/film';
import FilmCard from '../Components/FilmCard';

const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };

function FilmModal({ film, groups, onClose, onSave }) {
  const [form, setForm] = useState(film || { title: '', year: new Date().getFullYear(), director: '', genre: 'Dram', runtime: 100, status: 'watched', rating: 0, date: new Date().toISOString().slice(0, 10), note: '', group: groups[0] || 'Favorilerim', tone: ['mint','pink','blue','violet','sand','orange'][Math.floor(Math.random()*6)], mark: 'KADRAJ' });
  const [movieQuery, setMovieQuery] = useState('');
  const [movieResults, setMovieResults] = useState([]);
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchError, setSearchError] = useState('');
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
  useEffect(() => {
    if (film || movieQuery.trim().length < 2) { setMovieResults([]); setSearchError(''); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchBusy(true); setSearchError('');
      try {
        const response = await fetch(`/.netlify/functions/tmdb-search?query=${encodeURIComponent(movieQuery.trim())}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Film araması başarısız.');
        setMovieResults(data);
      } catch (error) { if (error.name !== 'AbortError') { setMovieResults([]); setSearchError(error.message); } }
      finally { if (!controller.signal.aborted) setSearchBusy(false); }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [movieQuery, film]);
  const selectMovie = async movie => {
    setSearchBusy(true); setSearchError('');
    try {
      const response = await fetch(`/.netlify/functions/tmdb-search?id=${movie.tmdb_id}`);
      const details = await response.json();
      if (!response.ok) throw new Error(details.error || 'Film detayları alınamadı.');
      setForm(current => ({ ...current, ...details, status: current.status, rating: current.rating, date: current.date, note: current.note, group: current.group }));
      setMovieResults([]); setMovieQuery('');
    } catch (error) { setSearchError(error.message); }
    finally { setSearchBusy(false); }
  };
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div className="modal-head"><div><span className="eyebrow">KİŞİSEL ARŞİV</span><h2 id="modal-title">{film ? 'Filmi düzenle' : 'Arşive film ekle'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Kapat"><X/></button></div>
    <form onSubmit={e => { e.preventDefault(); onSave({ ...form, year: Number(form.year), runtime: Number(form.runtime), rating: Number(form.rating), id: film?.id || crypto.randomUUID() }); }}>
      {!film && <div className="tmdb-picker"><label>TMDB’de film ara<input value={movieQuery} onChange={e=>setMovieQuery(e.target.value)} placeholder="Film adını yaz, bilgileri otomatik doldur..." /></label>
        {searchBusy && <div className="tmdb-message">TMDB aranıyor…</div>}{searchError && <div className="tmdb-message tmdb-error">{searchError}</div>}
        {movieResults.length > 0 && <div className="tmdb-results">{movieResults.map(movie=><button type="button" key={movie.tmdb_id} className="tmdb-result" onClick={()=>selectMovie(movie)}>{movie.poster_url ? <img src={movie.poster_url} alt=""/> : <span className="tmdb-no-poster"><Film size={16}/></span>}<span><b>{movie.title}</b><small>{movie.year || 'Yıl bilinmiyor'}{movie.original_title && movie.original_title !== movie.title ? ` · ${movie.original_title}` : ''}</small></span><ArrowUpRight size={14}/></button>)}</div>}
        <small className="tmdb-hint">Sonuçlardan birini seçince film bilgileri doldurulur; puan ve not sana ait kalır.</small>
      </div>}
      <label>Film adı<input autoFocus required value={form.title} onChange={e => set('title', e.target.value)} placeholder="Örn. In the Mood for Love" /></label>
      <div className="form-row"><label>Yıl<input type="number" min="1888" max="2100" value={form.year} onChange={e => set('year', e.target.value)} /></label><label>Yönetmen<input value={form.director} onChange={e => set('director', e.target.value)} placeholder="Yönetmen" /></label></div>
      <div className="form-row"><label>Tür<select value={form.genre} onChange={e => set('genre', e.target.value)}>{['Dram','Komedi','Bilim kurgu','Romantik dram','Aksiyon','Gizem','Animasyon','Belgesel','Korku','Diğer'].map(x => <option key={x}>{x}</option>)}</select></label><label>Süre (dk)<input type="number" min="1" value={form.runtime} onChange={e => set('runtime', e.target.value)} /></label></div>
      <div className="form-row"><label>Durum<select value={form.status} onChange={e => set('status', e.target.value)}><option value="watched">İzledim</option><option value="watchlist">İzlenecek</option></select></label><label>Puan<select value={form.rating} onChange={e => set('rating', e.target.value)}><option value="0">Henüz puanlamadım</option>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1} / 10</option>)}</select></label></div>
      <label>Koleksiyon<select value={form.group} onChange={e => set('group', e.target.value)}>{groups.map(x=><option key={x}>{x}</option>)}</select></label>
      {form.status === 'watched' && <label>İzleme tarihi<input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></label>}
      <label>Kendi notun<textarea rows="3" value={form.note} onChange={e => set('note', e.target.value)} placeholder="Bu filmi neden hatırlamak istiyorsun?" /></label>
      <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Vazgeç</button><button className="button button-primary">{film ? 'Değişiklikleri kaydet' : 'Arşive ekle'}<ArrowUpRight size={16}/></button></div>
    </form>
  </section></div>;
}

export default function App() {
  const [films, setFilms] = useState(() => read('kadraj-films', starterFilms));
  const [groups, setGroups] = useState(() => read('kadraj-groups', starterGroups));
  const [section, setSection] = useState('all');
  const [activeGroup, setActiveGroup] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [modal, setModal] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const saveFilms = next => { setFilms(next); localStorage.setItem('kadraj-films', JSON.stringify(next)); };
  const saveGroups = next => { setGroups(next); localStorage.setItem('kadraj-groups', JSON.stringify(next)); };
  const watched = films.filter(x => x.status === 'watched');
  const watchlist = films.filter(x => x.status === 'watchlist');
  const average = watched.length ? (watched.reduce((a,x) => a + Number(x.rating || 0), 0) / watched.filter(x => x.rating).length || 0).toFixed(1) : '—';
  const visible = useMemo(() => {
    let result = films.filter(x => section === 'all' || (section === 'watched' ? x.status === 'watched' : section === 'watchlist' ? x.status === 'watchlist' : x.rating >= 9));
    if (activeGroup) result = result.filter(x => x.group === activeGroup);
    if (search.trim()) result = result.filter(x => `${x.title} ${x.director} ${x.genre} ${x.group}`.toLocaleLowerCase('tr').includes(search.toLocaleLowerCase('tr')));
    return result.sort((a,b) => sort === 'rating' ? b.rating-a.rating : sort === 'title' ? a.title.localeCompare(b.title,'tr') : (b.date || '').localeCompare(a.date || '') || b.year-a.year);
  }, [films, section, activeGroup, search, sort]);
  const heading = activeGroup || ({ all: 'Tüm filmler', watched: 'İzlediklerim', watchlist: 'İzlenecekler', favorites: 'Kalbimde kalanlar' }[section]);
  const nav = key => { setSection(key); setActiveGroup(''); setMenuOpen(false); };
  const addGroup = () => { const name = prompt('Yeni koleksiyonun adı:'); if (name?.trim() && !groups.includes(name.trim())) { saveGroups([...groups, name.trim()]); setActiveGroup(name.trim()); setSection('all'); } };
  const saveFilm = film => { const exists = films.some(x => x.id === film.id); saveFilms(exists ? films.map(x => x.id === film.id ? film : x) : [film, ...films]); setModal(null); setToast(exists ? 'Film bilgileri güncellendi' : 'Film arşivine eklendi'); setTimeout(() => setToast(''), 2400); };
  const toggleWatch = film => saveFilms(films.map(x => x.id === film.id ? { ...x, status: x.status === 'watched' ? 'watchlist' : 'watched', date: x.status === 'watched' ? '' : new Date().toISOString().slice(0,10) } : x));
  const deleteFilm = id => { if (confirm('Bu filmi arşivinden silmek istiyor musun?')) saveFilms(films.filter(x => x.id !== id)); };

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#home" onClick={() => nav('all')}><span className="brand-mark"><Clapperboard size={21}/></span><span>KADRAJ<small>kişisel film günlüğün</small></span></a>
      <div className="side-label">KÜTÜPHANE</div>
      <nav className="side-nav">
        <button className={section==='all'&&!activeGroup?'selected':''} onClick={() => nav('all')}><LayoutGrid size={17}/>Tüm filmler<span className="nav-count">{films.length}</span></button>
        <button className={section==='watched'?'selected':''} onClick={() => nav('watched')}><Film size={17}/>İzlediklerim<span className="nav-count">{watched.length}</span></button>
        <button className={section==='watchlist'?'selected':''} onClick={() => nav('watchlist')}><Bookmark size={17}/>İzlenecekler<span className="nav-count">{watchlist.length}</span></button>
        <button className={section==='favorites'?'selected':''} onClick={() => nav('favorites')}><Heart size={17}/>Kalbimde kalanlar</button>
      </nav>
      <div className="side-section"><div className="side-label">KOLEKSİYONLAR</div><button className="icon-button add-collection" onClick={addGroup} title="Koleksiyon oluştur"><Plus size={16}/></button></div>
      <nav className="collection-nav">{groups.map((group,i)=><button key={group} className={activeGroup===group?'selected':''} onClick={()=>{setActiveGroup(group);setSection('all');setMenuOpen(false)}}><span className={`collection-dot dot-${i%5}`}/>{group}<span className="nav-count">{films.filter(x=>x.group===group).length}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="mini-profile"><div className="avatar">M</div><div><strong>Benim arşivim</strong><small>Sinema meraklısı</small></div><ChevronDown size={15}/></div><div className="storage-note"><span className="storage-dot"/>Verilerin bu cihazda saklanıyor</div></div>
    </aside>

    <main className="main-area" id="home">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Menü"><Menu/></button><div className="breadcrumbs">Arşivim <span>/</span> <b>{heading}</b></div><div className="top-actions"><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Film, yönetmen ara..."/><kbd>⌘ K</kbd></label><button className="button button-primary top-add" onClick={()=>setModal({})}><Plus size={17}/>Film ekle</button></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={13}/> SİNEMA SENİN HİKÂYEN</div><h1>Her film bir <em>iz</em> bırakır.</h1><p>İzlediklerini hatırla. İzleyeceklerini biriktir. Kendi sinema atlasını oluştur.</p></div><div className="welcome-stamp"><span>BU AY</span><strong>{watched.filter(x=>x.date?.startsWith('2026-11')).length.toString().padStart(2,'0')}</strong><small>film izledin</small></div></section>
        <section className="stats-row"><div className="stat-card"><span>TOPLAM FİLM</span><strong>{films.length.toString().padStart(2,'0')}</strong><small>kişisel arşivinde</small></div><div className="stat-card"><span>İZLEDİKLERİM</span><strong>{watched.length.toString().padStart(2,'0')}</strong><small>{watchlist.length} film sırada bekliyor</small></div><div className="stat-card"><span>ORTALAMA PUANIN</span><strong className="score-stat">{average}<i>/10</i></strong><small>kendi değerlendirmene göre</small></div><div className="stat-quote"><span>✳</span><p>“Bir film biter.<br/>İçimizde devam eder.”</p><small>— KADRAJ NOTU</small></div></section>
        <section className="films-section"><div className="section-header"><div><div className="eyebrow">SENİN SEÇKİN</div><h2>{heading}<span className="result-count">{visible.length}</span></h2></div><div className="list-controls"><label className="sort-select"><SlidersHorizontal size={15}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">En son eklenen</option><option value="rating">Puana göre</option><option value="title">İsme göre</option></select><ChevronDown size={14}/></label><button className="button button-outline" onClick={()=>setModal({})}><Plus size={16}/>Film ekle</button></div></div>
          {visible.length ? <div className="film-grid">{visible.map(film=><FilmCard key={film.id} film={film} onEdit={setModal} onDelete={deleteFilm} onToggleWatch={toggleWatch}/>)}</div> : <div className="empty-state"><div className="empty-icon"><Film/></div><h3>Burada henüz bir film yok.</h3><p>Yeni bir film ekleyerek koleksiyonunu oluşturmaya başla.</p><button className="button button-primary" onClick={()=>setModal({})}><Plus size={16}/>İlk filmi ekle</button></div>}
        </section>
        <footer className="page-footer"><span>KADRAJ © 2026</span><span>Filmler geçer, hisleri kalır. <Heart size={12}/></span><span>Özel bir arşiv, sadece senin.</span></footer>
        <section className="tmdb-credit" aria-label="TMDB kaynak bilgisi"><a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer"><img src="/tmdb-logo.svg" alt="TMDB" /></a><div><span>KAYNAK / CREDITS</span><p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p></div></section>
      </div>
    </main>
    {modal && <FilmModal film={modal.id ? modal : null} groups={groups} onClose={()=>setModal(null)} onSave={saveFilm}/>}
    {toast && <div className="toast"><span>✓</span>{toast}</div>}
  </div>;
}
