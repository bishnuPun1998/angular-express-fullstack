# Contact API

Base URL: `/api/contacts`  ·  Page: `/contacts`

All responses: `{ success, message?, data?, meta?, errors? }`

| Method | Path | Purpose |
|---|---|---|
| POST   | `/api/contacts`        | Submit the form |
| POST   | `/api/contacts/search` | List — standard payload in JSON body |
| GET    | `/api/contacts`        | List — same options as query string |
| GET    | `/api/contacts/:id`    | One record |
| PATCH  | `/api/contacts/:id`    | Partial update (e.g. `{ "status": "resolved" }`) |
| DELETE | `/api/contacts/:id`    | Delete |

## Standard list payload

```json
{
  "page": 1,
  "limit": 10,
  "sort": [{ "field": "createdAt", "order": "desc" }],
  "search": "pricing",
  "filter": {
    "status": ["new", "in_progress"],
    "category": "sales",
    "email": "aarav@example.com",
    "createdAt": { "from": "2026-10-01", "to": "2026-10-12" }
  }
}
```

| Key | Default | Rules |
|---|---|---|
| page | 1 | integer >= 1 |
| limit | 10 | integer >= 1, clamped to 100 |
| sort | createdAt desc | fields: createdAt, updatedAt, name, email, subject, category, status; order: asc/desc |
| search | – | case-insensitive, over name/email/subject/message |
| filter.status | – | new, in_progress, resolved, closed (one or many) |
| filter.category | – | general, support, sales, feedback (one or many) |
| filter.email | – | exact match |
| filter.createdAt | – | `{ from?, to? }`, ISO date or datetime |

Anything outside this list returns `400` with a message saying what is allowed.

### Same thing as a query string

```
GET /api/contacts?page=2&limit=10&sort=createdAt:desc,name:asc&status=new,resolved&category=sales&search=pricing&filter[createdAt][from]=2026-10-01
```

## List response

```json
{
  "success": true,
  "data": [ { "id": "...", "name": "...", "email": "...", "subject": "...", "message": "...",
              "category": "sales", "status": "new", "createdAt": "...", "updatedAt": "..." } ],
  "meta": {
    "page": 1, "limit": 10, "total": 32, "totalPages": 4,
    "hasNextPage": true, "hasPrevPage": false,
    "search": "pricing",
    "filter": { "category": ["sales"] },
    "sort": [{ "field": "createdAt", "order": "desc" }]
  }
}
```

## Create

```bash
curl -X POST http://localhost:3000/api/contacts \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Sharma","email":"aarav@example.com","category":"sales",
       "subject":"Pricing question","message":"How much does the pro plan cost?"}'
```
`201` on success, `422` with `errors: [{ field, message }]` on validation failure.
