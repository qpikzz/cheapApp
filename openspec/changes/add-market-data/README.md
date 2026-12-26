# add-market-data

Proposed M1d Market Data change set. Start with [proposal.md](proposal.md), then [design.md](design.md), the [market-data delta spec](specs/market-data/spec.md), [tasks.md](tasks.md), and [progress.md](progress.md).

Status: artifacts authored and strict validation recorded in progress; implementation, live provider calls, and executed tests are pending. Market Data owns optional client-initiated provider access, local cached facts and provenance, validation/freshness/stale/partial handling, verified equity sector families and turnover inputs, provider limits, privacy filters, and session isolation, while Holdings, Currencies, and Dashboard consume facts and retain their own valuation, conversion, selection, and display responsibilities.
