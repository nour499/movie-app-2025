import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of, shareReplay, catchError, tap } from 'rxjs';
import { Movie } from '../interfaces/movie';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private http = inject(HttpClient);
  private apiKey = environment.apiKey;
  private apiUrl = 'https://api.themoviedb.org/3';

  public wishList: Movie[] = [];
  public movieList: Movie[] = [];
  private readonly WISHLIST_KEY = 'movie_wishlist';
  
  // Cache pour TOUS les films (pas seulement now playing)
  private movieCache = new Map<number, Observable<Movie>>();

  constructor() {
    this.loadWishList();
  }

  // 🎬 Films actuellement à l'affiche (pour la page d'accueil seulement)
  getMovieList(): Observable<Movie[]> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US')
      .set('page', '1');

    return this.http.get<any>(
      `${this.apiUrl}/movie/now_playing`,
      { params }
    ).pipe(
      map(res => res.results || []),
      tap(movies => {
        this.movieList = movies;
      }),
      catchError(error => {
        console.error('Error loading now playing movies:', error);
        return of([]);
      })
    );
  }

  // 🔍 Recherche optimisée - recherche TOUS les films
  searchMovies(query: string): Observable<Movie[]> {
    const trimmedQuery = query.trim();
    
    if (!trimmedQuery) {
      return of([]);
    }

    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('query', trimmedQuery)
      .set('language', 'en-US')
      .set('page', '1')
      .set('include_adult', 'false');

    return this.http.get<any>(
      `${this.apiUrl}/search/movie`,
      { params }
    ).pipe(
      map(res => res.results || []),
      catchError(error => {
        console.error('Search error:', error);
        return of([]);
      })
    );
  }

  // 🎞️ Détails film - fonctionne avec TOUS les films (ID quelconque)
  getMovieById(id: number): Observable<Movie> {
    // Vérifier le cache d'abord
    if (this.movieCache.has(id)) {
      return this.movieCache.get(id)!;
    }

    // Charger avec informations étendues
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US')
      .set('append_to_response', 'credits,videos,similar');

    const request$ = this.http.get<any>(
      `${this.apiUrl}/movie/${id}`,
      { params }
    ).pipe(
      map(response => {
        // Transformer la réponse API en objet Movie complet
        const movie: Movie = {
          id: response.id,
          title: response.title,
          original_title: response.original_title,
          overview: response.overview || 'No overview available.',
          poster_path: response.poster_path,
          backdrop_path: response.backdrop_path,
          release_date: response.release_date,
          vote_average: response.vote_average,
          vote_count: response.vote_count,
          popularity: response.popularity,
          adult: response.adult,
          video: response.video,
          original_language: response.original_language,
          genre_ids: response.genres?.map((g: any) => g.id) || [],
          
          // Propriétés étendues
          runtime: response.runtime,
          genres: response.genres?.map((g: any) => ({ id: g.id, name: g.name })) || [],
          budget: response.budget,
          revenue: response.revenue,
          tagline: response.tagline,
          status: response.status
        };
        
        return movie;
      }),
      shareReplay(1), // Cache la réponse
      catchError(error => {
        console.error(`Error loading movie ${id}:`, error);
        // Retourner un film par défaut en cas d'erreur
        return of(this.createDefaultMovie(id));
      })
    );

    this.movieCache.set(id, request$);
    return request$;
  }

  // 🔄 Films populaires (alternative pour la page d'accueil)
  getPopularMovies(): Observable<Movie[]> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US')
      .set('page', '1');

    return this.http.get<any>(
      `${this.apiUrl}/movie/popular`,
      { params }
    ).pipe(
      map(res => res.results || []),
      catchError(error => {
        console.error('Error loading popular movies:', error);
        return of([]);
      })
    );
  }

  // 🆕 Films à venir
  getUpcomingMovies(): Observable<Movie[]> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US')
      .set('page', '1');

    return this.http.get<any>(
      `${this.apiUrl}/movie/upcoming`,
      { params }
    ).pipe(
      map(res => res.results || []),
      catchError(error => {
        console.error('Error loading upcoming movies:', error);
        return of([]);
      })
    );
  }

  // 🏆 Films mieux notés
  getTopRatedMovies(): Observable<Movie[]> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US')
      .set('page', '1');

    return this.http.get<any>(
      `${this.apiUrl}/movie/top_rated`,
      { params }
    ).pipe(
      map(res => res.results || []),
      catchError(error => {
        console.error('Error loading top rated movies:', error);
        return of([]);
      })
    );
  }

  // Vérifier si un film existe (utile avant navigation)
  isMovieAvailable(id: number): Observable<boolean> {
    return this.getMovieById(id).pipe(
      map(movie => movie && movie.id > 0),
      catchError(() => of(false))
    );
  }

  // ❤️ Gestion de la wishlist
  private loadWishList() {
    try {
      const saved = localStorage.getItem(this.WISHLIST_KEY);
      if (saved) {
        this.wishList = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
      this.wishList = [];
    }
  }

  private saveWishList() {
    try {
      localStorage.setItem(this.WISHLIST_KEY, JSON.stringify(this.wishList));
    } catch (error) {
      console.error('Error saving wishlist:', error);
    }
  }

  addToWishList(movie: Movie) {
    const exists = this.wishList.some(m => m.id === movie.id);
    if (!exists) {
      this.wishList.push(movie);
      this.saveWishList();
    }
  }

  removeFromWishList(id: number) {
    this.wishList = this.wishList.filter(m => m.id !== id);
    this.saveWishList();
  }

  isInWishList(id: number): boolean {
    return this.wishList.some(m => m.id === id);
  }

  clearWishList() {
    this.wishList = [];
    this.saveWishList();
  }

  // 🔄 Nettoyer le cache
  clearCache(): void {
    this.movieCache.clear();
  }

  clearMovieCache(id: number): void {
    this.movieCache.delete(id);
  }

  // 🔧 Méthodes utilitaires
  getImageUrl(path: string | null, size: 'w200' | 'w300' | 'w500' = 'w300'): string {
    if (!path) return 'assets/no-poster.jpg';
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }

  // 🎯 Précharger un film
  preloadMovie(id: number): void {
    if (!this.movieCache.has(id)) {
      this.getMovieById(id).subscribe();
    }
  }

  // 🎬 Créer un film par défaut (pour les erreurs)
  private createDefaultMovie(id: number): Movie {
    return {
      id: id,
      title: 'Movie Not Found',
      original_title: 'Movie Not Found',
      overview: 'Sorry, this movie could not be loaded from our database.',
      poster_path: null,
      backdrop_path: null,
      release_date: null,
      vote_average: 0,
      vote_count: 0,
      popularity: 0,
      adult: false,
      video: false,
      original_language: 'en',
      genre_ids: [],
      runtime: 0,
      genres: [],
      budget: 0,
      revenue: 0,
      tagline: '',
      status: 'Unknown'
    };
  }

  // 📊 Récupérer des films similaires
  getSimilarMovies(movieId: number): Observable<Movie[]> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US')
      .set('page', '1');

    return this.http.get<any>(
      `${this.apiUrl}/movie/${movieId}/similar`,
      { params }
    ).pipe(
      map(res => res.results || []),
      catchError(error => {
        console.error(`Error loading similar movies for ${movieId}:`, error);
        return of([]);
      })
    );
  }

  // 🎭 Récupérer les crédits du film
  getMovieCredits(movieId: number): Observable<any> {
    const params = new HttpParams()
      .set('api_key', this.apiKey);

    return this.http.get<any>(
      `${this.apiUrl}/movie/${movieId}/credits`,
      { params }
    ).pipe(
      catchError(error => {
        console.error(`Error loading credits for ${movieId}:`, error);
        return of({ cast: [], crew: [] });
      })
    );
  }

  // 🎥 Récupérer les vidéos du film
  getMovieVideos(movieId: number): Observable<any> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US');

    return this.http.get<any>(
      `${this.apiUrl}/movie/${movieId}/videos`,
      { params }
    ).pipe(
      map(res => res.results || []),
      catchError(error => {
        console.error(`Error loading videos for ${movieId}:`, error);
        return of([]);
      })
    );
  }

  // 🔍 Recherche multi-critères
  discoverMovies(options: {
    with_genres?: string;
    primary_release_year?: number;
    sort_by?: string;
    page?: number;
  } = {}): Observable<{ results: Movie[]; total_pages: number }> {
    let params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('language', 'en-US')
      .set('page', options.page?.toString() || '1');

    if (options.with_genres) {
      params = params.set('with_genres', options.with_genres);
    }
    if (options.primary_release_year) {
      params = params.set('primary_release_year', options.primary_release_year.toString());
    }
    if (options.sort_by) {
      params = params.set('sort_by', options.sort_by);
    }

    return this.http.get<any>(
      `${this.apiUrl}/discover/movie`,
      { params }
    ).pipe(
      map(res => ({
        results: res.results || [],
        total_pages: res.total_pages || 1
      })),
      catchError(error => {
        console.error('Error discovering movies:', error);
        return of({ results: [], total_pages: 1 });
      })
    );
  }
}