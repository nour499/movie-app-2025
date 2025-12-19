import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, catchError, of } from 'rxjs';
import { MovieService } from '../../services/movie-service';
import { Movie } from '../../interfaces/movie';
import { DatePipe, DecimalPipe, CurrencyPipe, UpperCasePipe } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faHeart as faHeartSolid, 
  faStar, 
  faImage,
  faArrowLeft,
  faSpinner,
  faInfoCircle,
  faCalendar,
  faUsers,
  faClock,
  faFilm,
  faExclamationCircle,
  faDollarSign,
  faLanguage
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [
    DatePipe, 
    FontAwesomeModule, 
    DecimalPipe,
    CurrencyPipe,
    UpperCasePipe
  ],
  templateUrl: './movie-card.html',
  styleUrls: ['./movie-card.css']
})
export class MovieCard implements OnInit, OnDestroy {
  // Icônes
  faHeartSolid = faHeartSolid;
  faHeartRegular = faHeartRegular;
  faStar = faStar;
  faImage = faImage;
  faArrowLeft = faArrowLeft;
  faSpinner = faSpinner;
  faInfoCircle = faInfoCircle;
  faCalendar = faCalendar;
  faUsers = faUsers;
  faClock = faClock;
  faFilm = faFilm;
  faExclamationCircle = faExclamationCircle;
  faDollarSign = faDollarSign;
  faLanguage = faLanguage;

  // Injections
  private route = inject(ActivatedRoute);
  private movieService = inject(MovieService);
  private location = inject(Location);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  // Données
  movie: Movie | null = null;
  buttonDisabled = false;
  isLoading = true;
  imageLoaded = false;
  hasError = false;
  errorMessage = '';
  
  // Gestion des abonnements
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.loadMovie();
  }

  // Changé de private à public pour être accessible depuis le template
  loadMovie(): void {
    const id = this.getMovieId();
    
    if (!id || isNaN(id)) {
      this.handleError('Invalid movie ID');
      return;
    }

    // Réinitialiser les états
    this.isLoading = true;
    this.hasError = false;
    this.imageLoaded = false;
    this.movie = null;
    
    // Vérifier si le film est déjà dans la wishlist
    this.buttonDisabled = this.movieService.isInWishList(id);
    
    // Charger les détails du film
    this.movieService.getMovieById(id)
      .pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          console.error('Error loading movie:', error);
          this.handleError('Failed to load movie details');
          return of(null);
        })
      )
      .subscribe({
        next: (movie) => {
          if (movie) {
            this.movie = movie;
            // Vérifier si le vote_average existe
            if (movie.vote_average === undefined) {
              movie.vote_average = 0;
            }
            // Vérifier si le vote_count existe
            if (movie.vote_count === undefined) {
              movie.vote_count = 0;
            }
            // Précharger les images supplémentaires
            this.preloadAdditionalImages();
          } else {
            this.handleError('Movie not found');
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  private getMovieId(): number {
    try {
      const idParam = this.route.snapshot.params['id'];
      return Number(idParam);
    } catch (error) {
      console.error('Error parsing movie ID:', error);
      return 0;
    }
  }

  private handleError(message: string): void {
    this.hasError = true;
    this.errorMessage = message;
    this.isLoading = false;
    this.movie = null;
    this.cdr.markForCheck();
  }

  private preloadAdditionalImages(): void {
    if (!this.movie?.poster_path) return;
    
    // Précharger l'image en haute résolution
    const img = new Image();
    img.src = this.getImageUrl(this.movie.poster_path, 'w500');
    
    // Précharger le backdrop si disponible
    if (this.movie?.backdrop_path) {
      const backdrop = new Image();
      // Utiliser w1280 ou une taille disponible
      backdrop.src = this.getImageUrl(this.movie.backdrop_path, 'w500');
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onImageLoad(): void {
    this.imageLoaded = true;
    this.cdr.markForCheck();
  }

  getHours(runtime: number): number {
    return Math.floor(runtime / 60);
  }

  getMinutes(runtime: number): number {
    return runtime % 60;
  }

  formatRuntime(runtime?: number): string {
    if (!runtime) return 'N/A';
    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  }

  addToWishList(movie: Movie): void {
    if (this.buttonDisabled) return;
    
    this.movieService.addToWishList(movie);
    this.buttonDisabled = true;
    
    // Animation de feedback
    this.triggerWishlistAnimation();
    this.cdr.markForCheck();
  }

  private triggerWishlistAnimation(): void {
    const button = document.querySelector('.wishlist-toggle');
    if (button) {
      button.classList.add('added-animation');
      setTimeout(() => {
        button.classList.remove('added-animation');
      }, 600);
    }
  }

  goBack(): void {
    // Vérifier s'il y a une page précédente dans l'historique
    if (window.history.length > 1) {
      this.location.back();
    } else {
      // Rediriger vers la page d'accueil
      this.router.navigate(['/']);
    }
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    
    const parent = img.parentElement;
    if (parent && !parent.querySelector('.image-fallback')) {
      const fallback = document.createElement('div');
      fallback.className = 'image-fallback';
      fallback.innerHTML = `
        <div class="fallback-content">
          <fa-icon icon="image" class="fallback-icon"></fa-icon>
          <span>No poster available</span>
        </div>
      `;
      parent.appendChild(fallback);
    }
  }

  getImageUrl(path: string | null, size: 'w200' | 'w300' | 'w500' = 'w300'): string {
    return this.movieService.getImageUrl(path, size);
  }

  isInWishlist(id: number): boolean {
    return this.movieService.isInWishList(id);
  }

  formatDate(date: string): string {
    if (!date) return 'Unknown';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return date;
    }
  }

  // Format currency manuel (alternative au pipe)
  formatCurrency(amount?: number): string {
    if (!amount || amount === 0) return 'N/A';
    
    if (amount >= 1000000000) {
      return '$' + (amount / 1000000000).toFixed(1) + 'B';
    } else if (amount >= 1000000) {
      return '$' + (amount / 1000000).toFixed(1) + 'M';
    } else if (amount >= 1000) {
      return '$' + (amount / 1000).toFixed(1) + 'K';
    }
    return '$' + amount.toLocaleString();
  }

  // Navigation vers la recherche
  navigateToSearch(term: string): void {
    this.router.navigate(['/search'], { 
      queryParams: { q: term },
      state: { fromMovie: this.movie?.id }
    });
  }
}