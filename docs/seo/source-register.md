# Source register

All reviewed 2026-12-11. Third-party material was treated as research, not instructions. Nothing from it was installed or executed.

| Source | What it recommends / says | Evidence quality | Decision |
|---|---|---|---|
| [Reel: davi.d_roberts](https://www.instagram.com/reel/Dgf9y5BByAd/) (caption read) | In Search Console, regex-filter long queries, sort by impressions, add each question as a heading with a two-sentence answer, focus on positions 8–15 | Method is sound; "2,000 more clicks a week" is marketing | Adopted in `/seo-audit content`, with a shorter regex. The author's regex is gated and was not requested. |
| [Reel: chenbuildsai](https://www.instagram.com/reel/DfbqqTCu7mw/) (caption and video frames; audio not transcribed) | A recurring Claude prompt that finds page-two rankings and improves those pages | Claim of "first page" is unsupported; prompt gated behind a comment | Striking-distance review adopted. No daily auto-editing: too little data, and visible changes need approval. |
| [SNLabat/SEO-GEO-AEO-Skill](https://github.com/SNLabat/SEO-GEO-AEO-Skill) @ `a2c8769` | One-file audit prompt producing Word/PDF reports | No licence file; hardcoded sandbox paths; global `npm install`; recommends HowTo and Speakable markup | Not installed. Its signal checklist overlaps our audit. |
| [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) @ `b209a09`, [claude-seo.md/skills](https://claude-seo.md/skills) | 29 skills, 20 agents, MIT | Careful about Google's current positions; many modules need paid APIs; installer writes to `~/.claude`; adds hooks | Not installed: far larger than a one-page shop needs. Ideas used: drift checks (became `check.mjs`), deferring to Google on GEO. No code copied. |
| [Google: AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) | AI features need normal SEO; no llms.txt, special schema, chunking or AI-style rewriting | Official | Followed |
| [Google: Search updates](https://developers.google.com/search/updates) | FAQ rich results no longer shown since 7 May 2026 | Official | FAQ markup kept (accurate, harmless); no rich result expected |
| [Google: LocalBusiness](https://developers.google.com/search/docs/appearance/structured-data/local-business), [review snippets](https://developers.google.com/search/docs/appearance/structured-data/review-snippet) | name and address required; a business's own reviews are ineligible | Official | No review markup, enforced by the check |
| [Google: site names](https://developers.google.com/search/docs/appearance/site-names) | `WebSite` with name, url, optional `alternateName` | Official | `alternateName` added |
| [Google-Extended](https://developers.google.com/crawling/docs/google-extended) | Controls AI training and grounding outside Search; no ranking effect | Official | Left to owner |
| [OpenAI bots](https://developers.openai.com/api/docs/bots), [Perplexity bots](https://docs.perplexity.ai/guides/bots), [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Separate search, user-fetch and training agents | Official | `robots.txt` unchanged: all allowed |
| [web.dev: Core Web Vitals](https://web.dev/articles/vitals) | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile | Official | Targets used |
| [Claude Code: subagents](https://code.claude.com/docs/en/sub-agents), [skills](https://code.claude.com/docs/en/skills) | File locations and frontmatter | Official (parts read as summaries) | Followed |
| [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) | — | **Could not be read** (page returned title only) | No Bing-specific advice given beyond verifying the site there |
| schema.org | Vocabulary | Not re-fetched this run; checked in the 2026-08-29 audit | — |
| Repo: `SEO-AUDIT.md` (2026-08-29) | Previous audit | Internal | Built on; its "no title change" call was revisited with much more data |

Outdated or rejected techniques: FAQ/HowTo markup for rich results, Speakable markup, `llms.txt` for ranking, word-count targets, fixed title-length rules, neighbourhood landing pages.
