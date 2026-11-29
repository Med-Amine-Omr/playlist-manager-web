import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../config/api-base-url';
import { Page } from '../page.model';
import {
    CreatePlaylistRequest,
    Playlist,
    PlaylistSearchCriteria,
    UpdatePlaylistRequest,
} from './playlist.model';

@Injectable({ providedIn: 'root' })
export class PlaylistApi {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = inject(API_BASE_URL);

    list(criteria: PlaylistSearchCriteria): Observable<Page<Playlist>> {
        let params = new HttpParams().set('page', criteria.page).set('size', criteria.size);
        if (criteria.owner) {
            params = params.set('owner', criteria.owner);
        }
        if (criteria.visibility) {
            params = params.set('visibility', criteria.visibility);
        }
        return this.http.get<Page<Playlist>>(`${this.baseUrl}/playlists`, { params });
    }

    create(request: CreatePlaylistRequest): Observable<Playlist> {
        return this.http.post<Playlist>(`${this.baseUrl}/playlists`, request);
    }

    update(id: string, request: UpdatePlaylistRequest): Observable<Playlist> {
        return this.http.put<Playlist>(`${this.baseUrl}/playlists/${id}`, request);
    }

    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/playlists/${id}`);
    }
}