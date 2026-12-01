import { Star, MoreHorizontal, Clock3, Check, BookmarkPlus } from 'lucide-react';

export function Poster({ film, compact = false }) {
  return <div className={`poster poster-${film.tone || 'slate'} ${compact ? 'poster-compact' : ''}`}>
    {film.poster_url && <img className="poster-image" src={film.poster_url} alt={`${film.title} film afişi`} loading="lazy" />}
    <div className="poster-grain" /><span className="poster-mark">{film.mark || 'KADRAJ'}</span>
    <div className="poster-title">{film.title}</div><span className="poster-year">{film.year} · {film.genre}</span>
  </div>;
}

export default function FilmCard({ film, onEdit, onDelete, onToggleWatch }) {
  return <article className="film-card">
    <div className="poster-wrap"><Poster film={film} />
      <button className="icon-button card-menu" aria-label={`${film.title} seçenekleri`} onClick={() => onEdit(film)}><MoreHorizontal size={18}/></button>
      <button className={`quick-status ${film.status === 'watched' ? 'is-watched' : ''}`} onClick={() => onToggleWatch(film)} title={film.status === 'watched' ? 'İzlenecek listesine al' : 'İzlendi olarak işaretle'}>
        {film.status === 'watched' ? <Check size={14}/> : <BookmarkPlus size={14}/>}<span>{film.status === 'watched' ? 'İzledim' : 'Listemde'}</span>
      </button>
    </div>
    <div className="film-info"><div className="film-heading"><h3>{film.title}</h3>{film.rating > 0 && <span className="rating"><Star size={13} fill="currentColor"/>{film.rating}</span>}</div>
      <p>{film.year} <span>·</span> {film.genre}</p>
      <div className="film-foot"><span>{film.group || 'Koleksiyonsuz'}</span><span><Clock3 size={12}/>{film.runtime} dk</span></div>
      <div className="card-actions"><button onClick={() => onEdit(film)}>Düzenle</button><button onClick={() => onDelete(film.id)}>Sil</button></div>
    </div>
  </article>;
}
