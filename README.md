# Playlist Manager — Web

Angular front-end of the Music Playlist Management System.
Backend: [playlist-manager-api](https://github.com/Med-Amine-Omr/playlist-manager-api)

## Tech stack
- Angular (standalone components, signals, zoneless, new control flow)
- Angular Material + CDK (drag & drop)
- Vitest, ESLint, GitHub Actions

## Architecture

| Folder | Content |
|---|---|
| `core/` | App-wide singletons: configuration, HTTP error handling, notifications |
| `shared/` | Reusable UI without business logic |
| `features/` | One lazy-loaded folder per feature (catalog, playlists, player) |

- The API URL comes from Angular environment files (`fileReplacements`) and is injected
  through the `API_BASE_URL` token: services never import the environment directly.
- A functional HTTP interceptor turns every RFC 9457 Problem Details response into a typed
  `ApiError`. Field validation errors are displayed in forms; other errors in a notification.
- All components use `OnPush` change detection.

## Run locally
Requirements: Node.js 24, the API running on http://localhost:8080.

    npm install
    npm start

Open http://localhost:4200.

## Features

### Song catalog (`/catalog`)
- Debounced free-text search (300 ms) on title, artist and album, genre filter loaded from the API.
- Server-side pagination: only the current page is downloaded.
- State managed with signals: `computed` search criteria, `linkedSignal` page index that resets to the first page when a filter changes. RxJS is used only where it shines (`debounceTime`, `switchMap` cancelling outdated requests), bridged with `toObservable` / `toSignal`: no manual subscriptions.
- The stream survives errors: a failed request shows an error state, the next search works again.

## Environments

| Configuration | File | Command |
|---|---|---|
| development | `environment.development.ts` | `ng serve` (default), `ng build -c development` |
| production | `environment.ts` | `ng build` (default) |

## Quality

    npm run lint
    npm test -- --watch=false
    npm run build

## Branching strategy
Simplified GitFlow, same as the API: `main` (production, protected), `develop` (integration,
default, protected), `feature/*` and `release/*` merged through pull requests with a green CI.

## Roadmap
- [x] v0.1.0 — Foundation: layout, routing, environments, error handling, CI
- [ ] v0.2.0 — Song catalog
- [ ] v0.3.0 — Playlists management
- [ ] v0.4.0 — Playlist detail with drag & drop