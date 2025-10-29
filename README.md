## My Podcast API

NestJS API that exposes podcast and episode resources using in-memory repositories with seed data persisted to `data/seed.json` for local development.

### Features

- RESTful endpoints under `/api/v1` for podcasts and nested episodes.
- Class-validator DTOs with global validation/serialization pipes.
- Global success envelope and error filter for consistent responses.
- Swagger UI available at `/docs` and OpenAPI JSON at `/docs/json`.
- In-memory repositories with optional persistence to `data/seed.json`.
- Unit tests covering core business rules for podcasts and episodes.

### Getting Started

```bash
npm install
npm run start:dev
```

Application boots on `http://localhost:3000`. The API is namespaced with `/api/v1`. 

### Key Endpoints

- `GET /api/v1/podcasts?page=1&limit=10&q=metrics`
- `GET /api/v1/podcasts/:id?include=episodes`
- `GET /api/v1/podcasts/:podcastId/episodes?page=1&limit=10&published=true`
- `POST /api/v1/podcasts` and `POST /api/v1/podcasts/:podcastId/episodes`
- `PATCH /api/v1/podcasts/:id` and `PATCH /api/v1/podcasts/:podcastId/episodes/:episodeId`
- `DELETE /api/v1/podcasts/:id` and `DELETE /api/v1/podcasts/:podcastId/episodes/:episodeId`

All successful responses follow the format:

```json
{
  "data": {},
  "meta": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "count": 0,
    "hasNext": false,
    "hasPrevious": false
  }
}
```

For non-paginated resources `meta` is omitted and `data` contains the entity payload.

### Testing

```bash
npm run test
```

Unit tests mock the repositories to exercise validation and business rules without touching the filesystem.

### Seed Data

During development the repositories load and persist data to `data/seed.json`. The file is ignored when running tests (`NODE_ENV=test`) to keep the filesystem clean.
