import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { catchError, debounceTime, distinctUntilChanged, filter, finalize, map, of, switchMap } from 'rxjs';
import { PlaylistApi } from '../../../core/api/playlists/playlist-api';
import { Playlist, Visibility } from '../../../core/api/playlists/playlist.model';
import { emptyPage } from '../../../core/api/page.model';
import { NotificationService } from '../../../core/notification/notification.service';
import { OwnerPreference } from '../../../core/preferences/owner-preference';
import { ConfirmDialog, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';
import { DurationPipe } from '../../../shared/pipes/duration.pipe';
import {
  PlaylistFormDialog,
  PlaylistFormDialogData,
} from '../playlist-form-dialog/playlist-form-dialog';
import { RouterLink } from '@angular/router';

const DEFAULT_PAGE_SIZE = 12;

@Component({
  selector: 'app-playlists-page',
  imports: [
    DatePipe,
    DurationPipe,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSelectModule,
    RouterLink
],
  templateUrl: './playlists-page.html',
  styleUrl: './playlists-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaylistsPage {
  private readonly playlistApi = inject(PlaylistApi);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(NotificationService);
  private readonly ownerPreference = inject(OwnerPreference);

  protected readonly pageSizeOptions = [12, 24, 48];

  protected readonly ownerFilter = signal('');
  protected readonly visibilityFilter = signal<Visibility | null>(null);
  protected readonly pageSize = signal(DEFAULT_PAGE_SIZE);

  private readonly debouncedOwner = toSignal(
    toObservable(this.ownerFilter).pipe(
      debounceTime(300),
      map((owner) => owner.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  protected readonly pageIndex = linkedSignal({
    source: () => ({ owner: this.debouncedOwner(), visibility: this.visibilityFilter() }),
    computation: () => 0,
  });

  private readonly reloadVersion = signal(0);

  protected readonly loading = signal(false);
  protected readonly failed = signal(false);

  private readonly query = computed(() => ({
    criteria: {
      owner: this.debouncedOwner(),
      visibility: this.visibilityFilter(),
      page: this.pageIndex(),
      size: this.pageSize(),
    },
    version: this.reloadVersion(),
  }));

  protected readonly result = toSignal(
    toObservable(this.query).pipe(
      switchMap(({ criteria }) => {
        this.loading.set(true);
        this.failed.set(false);
        return this.playlistApi.list(criteria).pipe(
          catchError(() => {
            this.failed.set(true);
            return of(emptyPage<Playlist>(criteria.size));
          }),
          finalize(() => this.loading.set(false)),
        );
      }),
    ),
    { initialValue: emptyPage<Playlist>(DEFAULT_PAGE_SIZE) },
  );

  protected onOwnerInput(event: Event): void {
    this.ownerFilter.set((event.target as HTMLInputElement).value);
  }

  protected onVisibilityChange(visibility: Visibility | null): void {
    this.visibilityFilter.set(visibility);
  }

  protected onPageChange(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }

  protected openCreateDialog(): void {
    this.dialog
      .open<PlaylistFormDialog, PlaylistFormDialogData, Playlist>(PlaylistFormDialog, {
        data: { defaultOwner: this.ownerPreference.lastOwner() },
      })
      .afterClosed()
      .pipe(filter((created): created is Playlist => created !== undefined))
      .subscribe((created) => {
        this.ownerPreference.remember(created.owner);
        this.notifications.success(`Playlist "${created.name}" created`);
        this.reload();
      });
  }

  protected openEditDialog(playlist: Playlist): void {
    this.dialog
      .open<PlaylistFormDialog, PlaylistFormDialogData, Playlist>(PlaylistFormDialog, {
        data: { playlist },
      })
      .afterClosed()
      .pipe(filter((updated): updated is Playlist => updated !== undefined))
      .subscribe((updated) => {
        this.notifications.success(`Playlist "${updated.name}" updated`);
        this.reload();
      });
  }

  protected confirmDelete(playlist: Playlist): void {
    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'Delete playlist',
          message: `"${playlist.name}" will be permanently deleted.`,
          confirmLabel: 'Delete',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => this.playlistApi.delete(playlist.id)),
      )
      .subscribe({
        next: () => {
          this.notifications.success(`Playlist "${playlist.name}" deleted`);
          this.reloadAfterDeletion();
        },
        error: () => undefined,
      });
  }

  private reload(): void {
    this.reloadVersion.update((version) => version + 1);
  }

  private reloadAfterDeletion(): void {
    if (this.result().content.length === 1 && this.pageIndex() > 0) {
      this.pageIndex.update((index) => index - 1);
    } else {
      this.reload();
    }
  }
}
