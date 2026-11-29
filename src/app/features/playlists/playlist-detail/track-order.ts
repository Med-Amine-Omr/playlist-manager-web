import { moveItemInArray } from '@angular/cdk/drag-drop';
import { PlaylistDetail } from '../../../core/api/playlists/playlist.model';

export function withMovedTrack(playlist: PlaylistDetail, from: number, to: number): PlaylistDetail {
    const tracks = [...playlist.tracks];
    moveItemInArray(tracks, from, to);
    return {
        ...playlist,
        tracks: tracks.map((track, index) => ({ ...track, position: index })),
    };
}