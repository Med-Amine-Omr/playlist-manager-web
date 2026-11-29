import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'playlists' },
    {
        path: 'playlists',
        title: 'Playlists · Playlist Manager',
        loadComponent: () =>
            import('./features/playlists/playlists-page/playlists-page').then((m) => m.PlaylistsPage),
    },
    {
        path: 'playlists/:id',
        title: 'Playlist · Playlist Manager',
        loadComponent: () =>
            import('./features/playlists/playlist-detail/playlist-detail-page/playlist-detail-page').then(
                (m) => m.PlaylistDetailPage,
            ),
    },
    {
        path: 'catalog',
        title: 'Catalog · Playlist Manager',
        loadComponent: () =>
            import('./features/catalog/catalog-page/catalog-page').then((m) => m.CatalogPage),
    },
    {
        path: '**',
        title: 'Page not found · Playlist Manager',
        loadComponent: () =>
            import('./shared/not-found/not-found-page/not-found-page').then((m) => m.NotFoundPage),
    },
];
