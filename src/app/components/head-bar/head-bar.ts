import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faHeart } from '@fortawesome/free-solid-svg-icons';
import { NgStyle } from '@angular/common';
import { MovieService } from '../../services/movie-service';

@Component({
  selector: 'app-head-bar',
  standalone: true,
  imports: [FontAwesomeModule, NgStyle],
  templateUrl: './head-bar.html',
  styleUrl: './head-bar.css',
})
export class HeadBar {
  faHeart = faHeart;

  router = inject(Router);
  movieService = inject(MovieService);

  navigateTo() {
    this.router.navigate(['wishlist']);
  }

  setHeartStyle() {
    return this.movieService.wishList.length
      ? { color: '#e11d48' }
      : { color: '#9ca3af' };
  }
}
