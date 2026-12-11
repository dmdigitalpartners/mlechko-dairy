# Baseline and scoring

2026-12-11, production at commit `2d8d75e`, before the changes in the implementation log. Search data is in `private/baseline.md`.

## Lighthouse (lab, production, 3 runs each, median)

| | Performance | Accessibility | Best practices | SEO | LCP | FCP | CLS | TBT | Weight |
|---|---|---|---|---|---|---|---|---|---|
| Mobile | 97 | 100 | 100 | 100 | 2.6 s | 1.0 s | 0 | 0 ms | 2,044 KiB |
| Desktop | 100 | 100 | 100 | 100 | 0.6 s | 0.4 s | 0 | 0 ms | 3,983 KiB |

No real-user (CrUX) data. INP is unknown.

## Technical

Redirects to `https://www` are permanent and correct; unknown URLs return 404; staging host sends `noindex`; sitemap lists the 4 indexable pages; `/index.html` also returns 200 but canonicalises to `/`.

## Internal diagnostic score

Our own rubric for comparing runs. **Not a Google score** and says nothing certain about ranking.

| Category | Weight | Before | What holds it down |
|---|---:|---:|---|
| Technical and indexability | 25 | 92 | minor: duplicate `/index.html` |
| On-page and content | 20 | 65 | title and H1 never say "dairy shop"; thin product detail |
| Performance and UX | 15 | 90 | mobile LCP just over 2.5 s in lab; no field data |
| Structured data and entity | 10 | 85 | pin about 23 m off; listing name not declared |
| Local | 10 | 50 | few reviews; listing address malformed; no directions link; no social profiles |
| GEO and AEO | 10 | 70 | product questions not answered directly |
| Architecture and linking | 5 | 70 | single page (appropriate today) |
| Measurement and upkeep | 5 | 60 | no fast regression check; no routine |
| **Weighted total** | 100 | **77** | |
