import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDragPlaceholder, CdkDropList } from '@angular/cdk/drag-drop';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Observable, catchError, filter, finalize, map, of, switchMap } from 'rxjs';
import { Song } from '../../../../core/api/catalog/song.model';
import { PlaylistApi } from '../../../../core/api/playlists/playlist-api';
import { PLAYLIST_LIMITS, PlaylistDetail, Track } from '../../../../core/api/playlists/playlist.model';
import { ApiError } from '../../../../core/http/api-error';
import { NotificationService } from '../../../../core/notification/notification.service';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/confirm-dialog/confirm-dialog';
import { DurationPipe } from '../../../../shared/pipes/duration.pipe';
import { GenreLabelPipe } from '../../../../shared/pipes/genre-label.pipe';
import { SongPicker } from '../../song-picker/song-picker';
import { withMovedTrack } from '../track-order';

type LoadState =
  | { status: 'loading' }
  | { status: 'loaded'; playlist: PlaylistDetail }
  | { status: 'error'; notFound: boolean };

interface MutationOptions {
  successMessage?: string;
  rollbackTo?: PlaylistDetail;
}

@Component({
  selector: 'app-playlist-detail-page',
  imports: [
    RouterLink,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    CdkDragPlaceholder,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    DurationPipe,
    GenreLabelPipe,
    SongPicker,
  ],
  templateUrl: './playlist-detail-page.html',
  styleUrl: './playlist-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaylistDetailPage {
  readonly id = input.required<string>();

  private readonly playlistApi = inject(PlaylistApi);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(NotificationService);
  private readonly title = inject(Title);

  protected readonly maxTracks = PLAYLIST_LIMITS.maxTracks;
  protected readonly saving = signal(false);

  private readonly reloadVersion = signal(0);

  protected readonly state = toSignal(
    toObservable(computed(() => ({ id: this.id(), version: this.reloadVersion() }))).pipe(
      switchMap(({ id }) =>
        this.playlistApi.get(id).pipe(
          map((playlist): LoadState => ({ status: 'loaded', playlist })),
          catchError((error: ApiError) => of<LoadState>({ status: 'error', notFound: error.status === 404 })),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as LoadState },
  );

  protected readonly playlist = linkedSignal<PlaylistDetail | null>(() => {
    const state = this.state();
    return state.status === 'loaded' ? state.playlist : null;
  });

  protected readonly existingSongIds = computed<ReadonlySet<string>>(
    () => new Set(this.playlist()?.tracks.map((track) => track.song.id) ?? []),
  );

  constructor() {
    effect(() => {
      const playlist = this.playlist();
      if (playlist) {
        this.title.setTitle(`${playlist.name} · Playlist Manager`);
      }
    });
  }

  protected onDrop(event: CdkDragDrop<Track[]>): void {
    this.move(event.previousIndex, event.currentIndex);
  }

  protected moveUp(index: number): void {
    this.move(index, index - 1);
  }

  protected moveDown(index: number): void {
    this.move(index, index + 1);
  }

  private move(from: number, to: number): void {
    const current = this.playlist();
    if (!current || from === to || to < 0 || to >= current.tracks.length) {
      return;
    }

    this.playlist.set(withMovedTrack(current, from, to)); // optimistic: instant feedback
    this.mutate(this.playlistApi.moveTrack(current.id, from, to), { rollbackTo: current });
  }

  protected addSong(song: Song): void {
    const current = this.playlist();
    if (!current) {
      return;
    }
    this.mutate(this.playlistApi.addTrack(current.id, song.id), {
      successMessage: `"${song.title}" added to the playlist`,
    });
  }

  protected confirmRemove(track: Track): void {
    const current = this.playlist();
    if (!current) {
      return;
    }

    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Remove track',
          message: `Remove "${track.song.title}" from "${current.name}"?`,
          confirmLabel: 'Remove',
        },
      })
      .afterClosed()
      .pipe(filter((confirmed) => confirmed === true))
      .subscribe(() =>
        this.mutate(this.playlistApi.removeTrack(current.id, track.song.id), {
          successMessage: `"${track.song.title}" removed`,
        }),
      );
  }

  private mutate(request: Observable<PlaylistDetail>, options: MutationOptions = {}): void {
    this.saving.set(true);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (updated) => {
        this.playlist.set(updated);
        if (options.successMessage) {
          this.notifications.success(options.successMessage);
        }
      },
      error: (error: ApiError) => {
        if (options.rollbackTo) {
          this.playlist.set(options.rollbackTo);
        }
        if (error.status === 409 || error.status === 404) {
          this.reloadVersion.update((version) => version + 1);
        }
      },
    });
  }
}