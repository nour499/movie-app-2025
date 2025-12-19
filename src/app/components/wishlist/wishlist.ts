import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MovieService } from '../../services/movie-service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faTimes, 
  faFilm, 
  faStar, 
  faImage,
  faEye
} from '@fortawesome/free-solid-svg-icons';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [FontAwesomeModule,DatePipe],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
})
export class Wishlist {
  // Icônes
  faTimes = faTimes;
  faFilm = faFilm;
  faStar = faStar;
  faImage = faImage;
  faEye = faEye;

  movieService = inject(MovieService);
  router = inject(Router);

  navigateTo(id: number) {
    this.router.navigate(['', id]);
  }

  removeFromWishlist(id: number) {
    this.movieService.removeFromWishList(id);
  }

  goToMovies() {
    this.router.navigate(['/']);
  }

  handleImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }
}