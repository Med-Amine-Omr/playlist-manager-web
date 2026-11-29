import { Song } from '../catalog/song.model';

export type Visibility = 'PUBLIC' | 'PRIVATE';

export const PLAYLIST_LIMITS = {
    nameMaxLength: 100,
    descriptionMaxLength: 500,
    ownerMaxLength: 50,
    maxTracks: 500,
} as const;

export const OWNER_PATTERN = /^[A-Za-z0-9._-]+$/;

export interface Playlist {
    id: string;
    name: string;
    description: string | null;
    owner: string;
    visibility: Visibility;
    createdAt: string;
    updatedAt: string;
    trackCount: number;
    totalDurationSeconds: number;
}

export interface CreatePlaylistRequest {
    name: string;
    description: string | null;
    owner: string;
    visibility: Visibility;
}

export type UpdatePlaylistRequest = Omit<CreatePlaylistRequest, 'owner'>;

export interface PlaylistSearchCriteria {
    owner: string;
    visibility: Visibility | null;
    page: number;
    size: number;
}

export interface Track {
    position: number;
    addedAt: string;
    song: Song;
}

export interface PlaylistDetail extends Playlist {
    tracks: Track[];
}