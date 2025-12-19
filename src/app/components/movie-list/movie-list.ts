import { Component, inject, OnInit } from '@angular/core';
import { MovieService } from '../../services/movie-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-movie-list',
  standalone: true,
  templateUrl: './movie-list.html',
  styleUrl: './movie-list.css',
})
export class MovieList implements OnInit {

  movieService = inject(MovieService);
  router = inject(Router);

  ngOnInit(): void {
    this.movieService.getMovieList().subscribe(response => {
      this.movieService.movieList = response;
    });
  }

  navigateTo(id: number) {
    this.router.navigate(['', id]);
  }
}
