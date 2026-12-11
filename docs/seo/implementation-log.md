# Implementation log

## 2026-12-11 — SEO system and invisible fixes

Branch `seo/growth-agent`, based on `origin/main` `2d8d75e`. Not committed, pushed or deployed. Nothing visible on the page changed.

| Change | Why | Rollback |
|---|---|---|
| `<title>`, `og:title`, `twitter:title` → „Млечко — Магазин за млечни продукти, яйца и маслини в Пловдив“ | The title never said "магазин"; matches the Google category | revert `index.html` |
| `og:type` `business.business` → `website` | Standard Open Graph type | same |
| `alternateName` („Млечко Магазин“, "Mlechko") on the business and website nodes | Google listing and domain use these names | same |
| `geo` corrected to 42.1405633, 24.7306409 | Previous value was about 23 m from the listing's pin | same |
| Alt text on the three "about" photos | Old text did not describe them | same |
| `sitemap.xml` `lastmod` (home; cookie policy) | Content changed | revert |
| `.vercelignore`: `docs/`, `scripts/`, `README.md` | Keep internal files off the live site | revert |
| `.gitignore`: `docs/seo/private/` | Public repo | revert |
| `scripts/seo/check.mjs`, npm scripts | Regression check | delete |
| `docs/seo/`, `.claude/agents`, `.claude/skills`, `.claude/rules/seo.md`, pointer in `CLAUDE.md` | Permanent SEO system | delete |

Verification (local):

- `npm run seo:check` passes; with `--live`, production status codes, redirects and staging `noindex` pass.
- Browser check (`seo-check.mjs`) against the local server passes.
- Screenshots before and after the page edits: no content or layout change. Local Lighthouse accessibility, best practices and SEO: 100.
- An independent read-only review found: two inaccurate alt texts, gaps in the checker, wording in committed docs that belonged in `private/`, and small errors in docs and agent instructions. All fixed. Eleven faults injected into copies of the site are now all caught by the checker.
- Not verified: that the new agent and commands load in a fresh session.

Effects on search can only be judged after deploy and recrawl, over several weeks.

## 2026-12-11 — Six visible changes (approved by the user)

Local only. Not committed, pushed or deployed.

| Change | Why | Rollback |
|---|---|---|
| H1 → „Млечен магазин. Истински вкус.“ | Says what the shop is | revert `index.html` |
| Directions link under the address (`data-cta="visit-directions"`) | One tap to navigate | same |
| FAQ: two new questions (eggs, olives by the kilo), fuller products answer; JSON-LD matches | Answers product questions with facts already on the page | same |
| Cookie settings button on the 404 page | Was missing (SEO-F-0016) | revert `404.html` |
| Map embed query → „Млечко Магазин“ | Uses the listing's name; looks the same | revert `index.html` |
| `hero-poster-900.webp` re-encoded (`cwebp -q 30`), 93 KB → 53 KB | Faster first paint on phones | `git checkout images/hero-poster-900.webp` |

Verified: `seo:check` and browser check pass; no console errors or horizontal overflow at 390 px and 1440 px; before/after screenshots reviewed; cookie button opens the banner. Speed effect not yet measured in production.
