import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../config/api-base-url';
import { Page } from '../page.model';
import { Genre, Song, SongSearchCriteria } from './song.model';

@Injectable({ providedIn: 'root' })
export class SongApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  search(criteria: SongSearchCriteria): Observable<Page<Song>> {
    let params = new HttpParams().set('page', criteria.page).set('size', criteria.size);
    if (criteria.text) {
      params = params.set('q', criteria.text);
    }
    if (criteria.genre) {
      params = params.set('genre', criteria.genre);
    }
    return this.http.get<Page<Song>>(`${this.baseUrl}/songs`, { params });
  }

  genres(): Observable<Genre[]> {
    return this.http.get<Genre[]>(`${this.baseUrl}/genres`);
  }
}