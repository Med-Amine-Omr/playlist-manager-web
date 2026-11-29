import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Observable, finalize } from 'rxjs';
import { ApiError } from '../../../core/http/api-error';
import { PlaylistApi } from '../../../core/api/playlists/playlist-api';
import {
  OWNER_PATTERN,
  PLAYLIST_LIMITS,
  Playlist,
  Visibility,
} from '../../../core/api/playlists/playlist.model';
import { applyServerErrors, requiredText } from '../../../shared/shared/forms/form-validation';

export interface PlaylistFormDialogData {
  playlist?: Playlist;
  defaultOwner?: string;
}

@Component({
  selector: 'app-playlist-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
  ],
  templateUrl: './playlist-form-dialog.html',
  styleUrl: './playlist-form-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaylistFormDialog {
  private readonly playlistApi = inject(PlaylistApi);
  private readonly dialogRef = inject<MatDialogRef<PlaylistFormDialog, Playlist>>(MatDialogRef);
  private readonly data = inject<PlaylistFormDialogData>(MAT_DIALOG_DATA);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  private readonly playlist = this.data.playlist;

  protected readonly limits = PLAYLIST_LIMITS;
  protected readonly isEdit = this.playlist !== undefined;
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected readonly form = this.formBuilder.group({
    name: [this.playlist?.name ?? '', [requiredText, Validators.maxLength(PLAYLIST_LIMITS.nameMaxLength)]],
    description: [
      this.playlist?.description ?? '',
      [Validators.maxLength(PLAYLIST_LIMITS.descriptionMaxLength)],
    ],
    owner: [
      { value: this.playlist?.owner ?? this.data.defaultOwner ?? '', disabled: this.isEdit },
      [requiredText, Validators.maxLength(PLAYLIST_LIMITS.ownerMaxLength), Validators.pattern(OWNER_PATTERN)],
    ],
    visibility: [this.playlist?.visibility ?? ('PUBLIC' as Visibility), Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.formError.set(null);

    this.save()
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (saved) => this.dialogRef.close(saved),
        error: (error: ApiError) => {
          const unmatched = applyServerErrors(this.form, error.fieldErrors);
          if (unmatched.length > 0) {
            this.formError.set(unmatched.join(' '));
          }
        },
      });
  }

  private save(): Observable<Playlist> {
    const { name, description, owner, visibility } = this.form.getRawValue();
    const details = { name: name.trim(), description: description.trim() || null, visibility };

    return this.playlist
      ? this.playlistApi.update(this.playlist.id, details)
      : this.playlistApi.create({ ...details, owner: owner.trim() });
  }
}
