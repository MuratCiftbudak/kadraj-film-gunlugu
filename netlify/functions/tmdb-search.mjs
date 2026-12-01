const API_BASE = 'https://api.themoviedb.org/3';

export default async (request) => {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;
  if (!token && !apiKey) return Response.json({ error: 'TMDB anahtarı sunucuda ayarlanmamış.' }, { status: 503 });

  const url = new URL(request.url);
  const query = url.searchParams.get('query')?.trim();
  const id = url.searchParams.get('id');
  if (!query && !id) return Response.json({ error: 'Film adı veya TMDB film numarası gerekli.' }, { status: 400 });

  const endpoint = id
    ? `${API_BASE}/movie/${encodeURIComponent(id)}?append_to_response=credits&language=tr-TR`
    : `${API_BASE}/search/movie?include_adult=false&language=tr-TR&page=1&query=${encodeURIComponent(query)}`;

  try {
    const apiUrl = new URL(endpoint);
    if (apiKey && !token) apiUrl.searchParams.set('api_key', apiKey);
    const headers = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(apiUrl, { headers });
    if (!response.ok) return Response.json({ error: response.status === 401 ? 'TMDB anahtarı geçersiz.' : 'TMDB film bilgilerini getiremedi.' }, { status: response.status === 401 ? 401 : 502 });
    const data = await response.json();
    if (!id) return Response.json((data.results || []).slice(0, 8).map(movie => ({
      tmdb_id: movie.id,
      title: movie.title || movie.original_title,
      original_title: movie.original_title,
      year: Number((movie.release_date || '').slice(0, 4)) || '',
      overview: movie.overview || '',
      poster_url: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '',
      tone: 'slate',
    })));

    const director = data.credits?.crew?.find(person => person.job === 'Director')?.name || '';
    return Response.json({
      tmdb_id: data.id,
      title: data.title || data.original_title,
      year: Number((data.release_date || '').slice(0, 4)) || '',
      director,
      genre: data.genres?.[0]?.name || 'Diğer',
      runtime: data.runtime || 100,
      overview: data.overview || '',
      poster_url: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : '',
      tone: 'slate',
    });
  } catch {
    return Response.json({ error: 'TMDB bağlantısı kurulamadı. Biraz sonra tekrar dene.' }, { status: 502 });
  }
};
