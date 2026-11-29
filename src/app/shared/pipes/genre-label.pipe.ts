import { Pipe, PipeTransform } from '@angular/core';
import { GENRE_LABELS, Genre } from '../../core/api/catalog/song.model';

@Pipe({ name: 'genreLabel' })
export class GenreLabelPipe implements PipeTransform {
  transform(genre: string | null | undefined): string {
    if (!genre) {
      return '';
    }
    return GENRE_LABELS[genre as Genre] ?? genre;
  }
}