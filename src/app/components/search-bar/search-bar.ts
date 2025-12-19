import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, takeUntil, catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faMagnifyingGlass, 
  faTimes, 
  faFilm, 
  faSearch,
  faImage,
  faStar,
  faHeart as faHeartSolid,
  faInfoCircle,
  faSpinner,
  faCalendar,
  faUsers,
  faFire
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { MovieService } from '../../services/movie-service';
import { Movie } from '../../interfaces/movie';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './search-bar.html',
  styleUrls: ['./search-bar.css']
})
export class SearchBar implements OnInit, OnDestroy {
  // Icônes
  faMagnifyingGlass = faMagnifyingGlass;
  faTimes = faTimes;
  faFilm = faFilm;
  faSearch = faSearch;
  faImage = faImage;
  faStar = faStar;
  faHeartSolid = faHeartSolid;
  faHeartRegular = faHeartRegular;
  faInfoCircle = faInfoCircle;
  faSpinner = faSpinner;
  faCalendar = faCalendar;
  faUsers = faUsers;
  faFire = faFire;

  // Données
  movies: Movie[] = [];
  searchValue: string = '';
  isLoading: boolean = false;
  showPopular: boolean = true;
  searchError: boolean = false;
  
  // Gestion des abonnements
  private destroy$ = new Subject<void>();

  // Référence à l'input
  @ViewChild('searchInput') searchInput!: ElementRef;

  constructor(
    public movieService: MovieService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🔍 SearchBar component initialized');
    this.loadPopularMovies();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearch(): void {
    // Configuration simple de la recherche
    // Vous pouvez réactiver le debounce plus tard
  }

  loadPopularMovies(): void {
    console.log('🎬 Loading popular movies...');
    this.isLoading = true;
    this.showPopular = true;
    this.searchError = false;
    this.searchValue = '';
    
    this.movieService.getMovieList()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (movies) => {
          console.log('✅ Popular movies loaded:', movies.length);
          this.movies = movies;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('❌ Error loading popular movies:', error);
          this.searchError = true;
          this.movies = [];
          this.cdr.markForCheck();
        }
      });
  }

  onSearchInput(): void {
    const term = this.searchValue.trim();
    console.log('⌨️ Search input:', term);
    
    if (term.length >= 2) {
      this.performSearch(term);
    } else if (term.length === 0) {
      this.loadPopularMovies();
    }
  }

  private performSearch(term: string): void {
    console.log('🚀 Performing search for:', term);
    this.isLoading = true;
    this.showPopular = false;
    this.searchError = false;
    
    this.movieService.searchMovies(term)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (movies) => {
          console.log('✅ Search results:', movies.length);
          this.movies = movies;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('❌ Search error:', error);
          this.searchError = true;
          this.movies = [];
          this.cdr.markForCheck();
        }
      });
  }

  searchMovie(): void {
    const term = this.searchValue.trim();
    if (term) {
      console.log('🔍 Manual search triggered');
      this.performSearch(term);
    } else {
      this.loadPopularMovies();
    }
  }

  resetToPopular(): void {
    console.log('🔄 Resetting to popular');
    this.searchValue = '';
    this.loadPopularMovies();
  }

  clearSearch(): void {
    console.log('🧹 Clearing search');
    this.searchValue = '';
    this.resetToPopular();
  }

  clearAll(): void {
    this.clearSearch();
  }

  navigateToMovie(id: number): void {
    console.log('🎬 Navigating to movie:', id);
    this.router.navigate(['/movie', id]);
  }

  toggleWishlist(movie: Movie, event: Event): void {
    event.stopPropagation();
    
    if (this.isInWishlist(movie.id)) {
      this.movieService.removeFromWishList(movie.id);
      console.log('❤️ Removed from wishlist:', movie.title);
    } else {
      this.movieService.addToWishList(movie);
      console.log('❤️ Added to wishlist:', movie.title);
    }
  }

  isInWishlist(id: number): boolean {
    return this.movieService.isInWishList(id);
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  // Méthodes utilitaires
  getMovieYear(releaseDate: string): string {
    if (!releaseDate) return 'N/A';
    return releaseDate.split('-')[0];
  }

  formatVoteCount(votes: number): string {
    if (votes >= 1000) {
      return `${(votes / 1000).toFixed(1)}k`;
    }
    return votes.toString();
  }

  getImageUrl(path: string | null, size: 'w200' | 'w300' | 'w500' = 'w200'): string {
    if (!path) return 'assets/images/no-poster.jpg';
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }

  onInputKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.searchMovie();
    }
  }

  onInputFocus(): void {
    if (this.searchInput?.nativeElement) {
      this.searchInput.nativeElement.select();
    }
  }

  // Performance
  trackByMovieId(index: number, movie: Movie): number {
    return movie.id;
  }
}