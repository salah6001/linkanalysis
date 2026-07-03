# MTEC Link Analysis Platform (MLAP) — MVP

OSINT investigation and link analysis console. This is the Phase 1 MVP slice from the
project spec: case management, manual entity/relationship entry, and interactive graph
visualization, backed by Neo4j for the graph and Postgres for case metadata and audit logs.

Evidence is tracked as metadata only in this MVP (no file storage yet — source, hash,
collector, description, notes).

## Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind CSS, Cytoscape.js (graph rendering)
- **Backend:** FastAPI, SQLAlchemy
- **Graph store:** Neo4j (entities + relationships)
- **Relational store:** Postgres (cases, audit log, evidence metadata)
- **Queue (reserved for future collectors/AI assistant):** Redis

## Running locally

Requires Docker and Docker Compose.

```bash
docker compose up --build
```

This starts:

| Service   | URL                              |
|-----------|-----------------------------------|
| Frontend  | http://localhost:3000             |
| Backend   | http://localhost:8000             |
| API docs  | http://localhost:8000/docs        |
| Neo4j browser | http://localhost:7474 (neo4j / mlap_password) |
| Postgres  | localhost:5432 (mlap / mlap)       |

On first run, the backend creates Postgres tables automatically (`Base.metadata.create_all`).
Neo4j requires no schema setup — nodes/relationships are created on demand.

## What's implemented

- **Cases** — create, list, view, update status, delete. Each case gets a human identifier
  (e.g. `EG-2026-001`) plus a UUID.
- **Entities** — Person, Organization, Domain, Infrastructure, SocialMedia, Contact, Evidence.
  Each has a label and arbitrary key/value properties.
- **Relationships** — USES, OWNS, REGISTERED_ON, HOSTED_ON, ASSOCIATED_WITH, MENTIONED_IN,
  EMPLOYED_BY, CONNECTED_TO, each with a 0–100 confidence score.
- **Graph visualization** — force-directed (fcose) layout, zoom/pan/drag, click a node to see
  its properties, edge hover shows relationship type + confidence.
- **Evidence metadata** — record source, SHA-256 hash, collector, description, notes per case
  (no actual file upload/storage in this slice).
- **Audit log** — every case/entity/relationship/evidence write is logged to Postgres
  (actor is currently hardcoded to `"system"` until auth is added).

## What's not implemented yet (see project spec for full roadmap)

- Authentication (JWT/OAuth2) and RBAC
- OSINT collectors (Sherlock, Maigret, Shodan, VirusTotal, HaveIBeenPwned, WHOIS, etc.)
- Correlation engine (automatic entity matching)
- Timeline module
- Chain-of-custody beyond the basic audit log
- PDF/DOCX/HTML report generation
- AI investigation assistant
- Actual evidence file storage

## Project structure

```
mlap/
├── backend/
│   └── app/
│       ├── main.py            # FastAPI app entrypoint
│       ├── config.py          # environment-driven settings
│       ├── models/case.py     # Postgres models (Case, AuditLog, EvidenceMetadata)
│       ├── schemas/           # Pydantic request/response models
│       ├── db/
│       │   ├── postgres.py        # SQLAlchemy session
│       │   ├── neo4j_client.py    # Neo4j driver/session
│       │   └── graph_repository.py # Cypher queries for entities/relationships
│       └── routers/           # cases, entities, relationships, graph, evidence
└── frontend/
    ├── app/
    │   ├── page.tsx            # case list
    │   └── cases/[id]/page.tsx # case workspace (graph + side panel)
    ├── components/             # GraphCanvas, forms, panels
    └── lib/                    # API client, types, styling helpers
```

## Next steps

The natural next slice (Phase 2 in the spec) is wiring up a real OSINT collector —
domain/WHOIS lookups are a good starting point since they require no API key and return
clean structured data you can map straight onto the Entity model.
