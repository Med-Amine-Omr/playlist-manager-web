import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../config/api-base-url';
import { Page } from '../page.model';
import {
    CreatePlaylistRequest,
    Playlist,
    PlaylistDetail,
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

    get(id: string): Observable<PlaylistDetail> {
        return this.http.get<PlaylistDetail>(`${this.baseUrl}/playlists/${id}`);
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

    addTrack(playlistId: string, songId: string): Observable<PlaylistDetail> {
        return this.http.post<PlaylistDetail>(`${this.baseUrl}/playlists/${playlistId}/tracks`, { songId });
    }

    removeTrack(playlistId: string, songId: string): Observable<PlaylistDetail> {
        return this.http.delete<PlaylistDetail>(`${this.baseUrl}/playlists/${playlistId}/tracks/${songId}`);
    }

    moveTrack(playlistId: string, fromPosition: number, toPosition: number): Observable<PlaylistDetail> {
        return this.http.post<PlaylistDetail>(`${this.baseUrl}/playlists/${playlistId}/tracks/move`, {
            fromPosition,
            toPosition,
        });
    }
}