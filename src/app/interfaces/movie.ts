export interface Movie {
  // Propriétés de base de l'API TMDB
  adult: boolean;
  backdrop_path: string | null;
  genre_ids: number[];
  id: number;
  original_language: string;
  original_title: string;
  overview: string;
  popularity: number;
  poster_path: string | null;
  release_date: string | null;
  title: string;
  video: boolean;
  vote_average: number;
  vote_count: number;
  
  // Propriétés étendues (disponibles dans les détails complets)
  runtime?: number;
  genres?: Genre[];
  budget?: number;
  revenue?: number;
  tagline?: string;
  status?: string;
  homepage?: string;
  imdb_id?: string;
  production_companies?: ProductionCompany[];
  production_countries?: ProductionCountry[];
  spoken_languages?: SpokenLanguage[];
  belongs_to_collection?: Collection;
  credits?: Credits;
  videos?: Videos;
  similar?: SimilarMovies;
  reviews?: Reviews;
  
  // Propriétés calculées/utilitaires
  formatted_runtime?: string;
  formatted_budget?: string;
  formatted_revenue?: string;
  formatted_release_date?: string;
  is_in_wishlist?: boolean;
  image_url?: string;
}

// Interfaces auxiliaires
export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface Collection {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

export interface Credits {
  cast: CastMember[];
  crew: CrewMember[];
}

export interface CastMember {
  adult: boolean;
  gender: number;
  id: number;
  known_for_department: string;
  name: string;
  original_name: string;
  popularity: number;
  profile_path: string | null;
  cast_id: number;
  character: string;
  credit_id: string;
  order: number;
}

export interface CrewMember {
  adult: boolean;
  gender: number;
  id: number;
  known_for_department: string;
  name: string;
  original_name: string;
  popularity: number;
  profile_path: string | null;
  credit_id: string;
  department: string;
  job: string;
}

export interface Videos {
  results: Video[];
}

export interface Video {
  iso_639_1: string;
  iso_3166_1: string;
  name: string;
  key: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
  id: string;
}

export interface SimilarMovies {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface Reviews {
  page: number;
  results: Review[];
  total_pages: number;
  total_results: number;
}

export interface Review {
  author: string;
  author_details: AuthorDetails;
  content: string;
  created_at: string;
  id: string;
  updated_at: string;
  url: string;
}

export interface AuthorDetails {
  name: string;
  username: string;
  avatar_path: string | null;
  rating: number | null;
}

// Interface pour les données de liste (simplifiée)
export interface MovieListItem {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string | null;
  vote_average: number;
  vote_count: number;
  overview: string;
  backdrop_path: string | null;
  genre_ids: number[];
  original_language: string;
  original_title: string;
  popularity: number;
  video: boolean;
  adult: boolean;
}

// Fonctions utilitaires pour créer des objets Movie
export function createDefaultMovie(partial?: Partial<Movie>): Movie {
  const defaultMovie: Movie = {
    adult: false,
    backdrop_path: null,
    genre_ids: [],
    id: 0,
    original_language: 'en',
    original_title: '',
    overview: 'No overview available.',
    popularity: 0,
    poster_path: null,
    release_date: null,
    title: 'Unknown Movie',
    video: false,
    vote_average: 0,
    vote_count: 0,
    runtime: 0,
    genres: [],
    budget: 0,
    revenue: 0,
    tagline: '',
    status: 'Released',
    homepage: '',
    imdb_id: '',
    production_companies: [],
    production_countries: [],
    spoken_languages: [],
    belongs_to_collection: undefined,
    credits: undefined,
    videos: undefined,
    similar: undefined,
    reviews: undefined,
    formatted_runtime: '0 min',
    formatted_budget: 'N/A',
    formatted_revenue: 'N/A',
    formatted_release_date: 'Unknown',
    is_in_wishlist: false,
    image_url: 'assets/no-poster.jpg'
  };

  return { ...defaultMovie, ...partial };
}

export function createMovieListItem(movie: any): MovieListItem {
  return {
    id: movie.id || 0,
    title: movie.title || 'Unknown Movie',
    poster_path: movie.poster_path || null,
    release_date: movie.release_date || null,
    vote_average: movie.vote_average || 0,
    vote_count: movie.vote_count || 0,
    overview: movie.overview || 'No overview available.',
    backdrop_path: movie.backdrop_path || null,
    genre_ids: movie.genre_ids || [],
    original_language: movie.original_language || 'en',
    original_title: movie.original_title || '',
    popularity: movie.popularity || 0,
    video: movie.video || false,
    adult: movie.adult || false
  };
}

// Fonctions de formatage
export function formatRuntime(minutes?: number): string {
  if (!minutes || minutes === 0) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

export function formatCurrency(amount?: number): string {
  if (!amount || amount === 0) return 'N/A';
  
  if (amount >= 1000000000) {
    return `$${(amount / 1000000000).toFixed(1)}B`;
  } else if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}K`;
  }
  return `$${amount.toLocaleString()}`;
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return 'Unknown';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch {
    return dateString;
  }
}

// Fonction pour valider un objet Movie
export function isValidMovie(movie: any): movie is Movie {
  return (
    typeof movie === 'object' &&
    movie !== null &&
    typeof movie.id === 'number' &&
    typeof movie.title === 'string'
  );
}

// Type pour la réponse de l'API de recherche
export interface MovieSearchResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

// Type pour les options de filtre
export interface MovieFilterOptions {
  genres?: number[];
  year?: number;
  minRating?: number;
  maxRating?: number;
  sortBy?: 'popularity' | 'vote_average' | 'release_date' | 'revenue';
  sortOrder?: 'asc' | 'desc';
}

// Type pour la pagination
export interface PaginationInfo {
  page: number;
  totalPages: number;
  totalResults: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}