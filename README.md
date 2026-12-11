# DocuHulp NL

AI assistant that explains Dutch rental contracts and official letters in plain English.
Work in progress.

**Stack:** Next.js, NestJS, PostgreSQL + pgvector, Ollama (local LLM)

## Status

- Upload (PDF), clause splitting, fact extraction
- Rule engine with sourced legal alerts (deposit cap, rent-increase caps, fixed-term contracts)
- JWT auth, per-user data isolation, full delete (GDPR)
- Runs on a CPU-only machine: no LLM needed for the legal checks

## Not built yet

- OCR for scans and photos
- Plain-language summaries and Q&A with a local LLM
- Next.js UI

## Rule engine quality

Evaluated on 13 synthetic Dutch rental contracts (see `apps/api/evals/report.md`).
Fact extraction: 95% F1. Alerts: 87% F1. Known failure modes are documented in the report.
The eval runs with `pnpm test` and fails if quality drops.
