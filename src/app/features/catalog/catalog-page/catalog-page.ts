import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { catchError, debounceTime, distinctUntilChanged, finalize, map, of, switchMap } from 'rxjs';
import { Genre, Song, SongSearchCriteria } from '../../../core/api/catalog/song.model';
import { SongApi } from '../../../core/api/catalog/song-api';
import { emptyPage } from '../../../core/api/page.model';
import { DurationPipe } from '../../../shared/pipes/duration.pipe';
import { GenreLabelPipe } from '../../../shared/pipes/genre-label.pipe';

const DEFAULT_PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-catalog-page',
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    DurationPipe,
    GenreLabelPipe,
  ],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogPage {
  private readonly songApi = inject(SongApi);

  protected readonly displayedColumns = ['title', 'artist', 'genre', 'releaseYear', 'bpm', 'duration'];
  protected readonly pageSizeOptions = [10, 20, 50];

  protected readonly query = signal('');
  protected readonly genre = signal<Genre | null>(null);
  protected readonly pageSize = signal(DEFAULT_PAGE_SIZE);

  private readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      map((text) => text.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  protected readonly pageIndex = linkedSignal({
    source: () => ({ text: this.debouncedQuery(), genre: this.genre() }),
    computation: () => 0,
  });

  protected readonly genres = toSignal(this.songApi.genres(), { initialValue: [] as Genre[] });
  protected readonly loading = signal(false);
  protected readonly failed = signal(false);

  private readonly criteria = computed<SongSearchCriteria>(() => ({
    text: this.debouncedQuery(),
    genre: this.genre(),
    page: this.pageIndex(),
    size: this.pageSize(),
  }));

  protected readonly result = toSignal(
    toObservable(this.criteria).pipe(
      switchMap((criteria) => {
        this.loading.set(true);
        this.failed.set(false);
        return this.songApi.search(criteria).pipe(
          catchError(() => {
            this.failed.set(true);
            return of(emptyPage<Song>(criteria.size));
          }),
          finalize(() => this.loading.set(false)),
        );
      }),
    ),
    { initialValue: emptyPage<Song>(DEFAULT_PAGE_SIZE) },
  );

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected clearSearch(): void {
    this.query.set('');
  }

  protected onGenreChange(genre: Genre | null): void {
    this.genre.set(genre);
  }

  protected onPageChange(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }
}
