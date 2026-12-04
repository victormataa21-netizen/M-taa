# ⫷ M⟐TAA ⫸ ONE

**Engineer Beyond Limits.**
An intelligent, offline-first personal operating environment by M@TAA Technologies.

## What this is
A Progressive Web App that combines productivity, analytics, learning, resource tracking, and simulation into one coherent dashboard. All data lives on your device in IndexedDB. No account on our servers. No tracking.

## Features (implemented & tested)
- **Dashboard** — live KPIs from your own data, 7-day chart, insights, activity feed.
- **Mind Analytics** — transparent productivity score formula, 30-day history, focus session log, habits.
- **Future Simulator** — bounded exponential progress model with visible math and explicit assumptions.
- **Knowledge Engine** — notes (CRUD), flashcards (CRUD), flashcard quiz runner, search.
- **Resource Tracker** — tasks, projects, expenses, per-category breakdown.
- **M⟐TAA AI** — offline rule-based assistant + optional OpenAI-compatible endpoint (you supply URL/key in Settings).
- **Auth** — local PBKDF2 (120k iterations) password hashing, session restore, security-question recovery.
- **PWA** — installable, service-worker cached, works offline.

## Quick start
1. Put `index.html`, `manifest.json`, `service-worker.js` in one folder.
2. Serve over HTTPS (or `localhost`) — service workers require a secure context:
