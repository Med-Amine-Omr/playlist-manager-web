export const GENRES = [
  'POP',
  'ROCK',
  'METAL',
  'HIP_HOP',
  'RNB',
  'ELECTRONIC',
  'JAZZ',
  'BLUES',
  'REGGAE',
  'LATIN',
] as const;

export type Genre = (typeof GENRES)[number];

export const GENRE_LABELS: Record<Genre, string> = {
  POP: 'Pop',
  ROCK: 'Rock',
  METAL: 'Metal',
  HIP_HOP: 'Hip-hop',
  RNB: 'R&B',
  ELECTRONIC: 'Electronic',
  JAZZ: 'Jazz',
  BLUES: 'Blues',
  REGGAE: 'Reggae',
  LATIN: 'Latin',
};

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: Genre;
  durationSeconds: number;
  bpm: number;
  releaseYear: number;
}

export interface SongSearchCriteria {
  text: string;
  genre: Genre | null;
  page: number;
  size: number;
}