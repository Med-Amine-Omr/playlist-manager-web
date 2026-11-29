import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { Song } from '../../../core/api/catalog/song.model';
import { SongApi } from '../../../core/api/catalog/song-api';
import { DurationPipe } from '../../../shared/pipes/duration.pipe';

const RESULT_SIZE = 10;

@Component({
  selector: 'app-song-picker',
  imports: [MatFormFieldModule, MatInputModule, MatIconModule, MatButtonModule, DurationPipe],
  templateUrl: './song-picker.html',
  styleUrl: './song-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SongPicker {
  readonly excludedSongIds = input<ReadonlySet<string>>(new Set());
  readonly disabled = input(false);
  readonly songSelected = output<Song>();

  private readonly songApi = inject(SongApi);

  protected readonly query = signal('');

  private readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      map((text) => text.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  private readonly results = toSignal(
    toObservable(this.debouncedQuery).pipe(
      switchMap((text) =>
        this.songApi.search({ text, genre: null, page: 0, size: RESULT_SIZE }).pipe(
          map((page) => page.content),
          catchError(() => of<Song[]>([])),
        ),
      ),
    ),
    { initialValue: [] as Song[] },
  );

  protected readonly rows = computed(() =>
    this.results().map((song) => ({ song, added: this.excludedSongIds().has(song.id) })),
  );

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
