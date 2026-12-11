# SEO system — mlechko-magazin.com

## How to use it

Open Claude Code in this folder. After the first install, start a new session so the agent and commands are picked up.

| Command | What it does | Changes the site? |
|---|---|---|
| `/seo-audit` (`local`, `geo`, `competitors`, `content`) | Full or focused audit, written to `private/reports/` | No |
| `/seo-optimize` | Implements the top open items; asks before anything visible | Yes |
| `/seo-check` (`live`) | Fast regression check | No |
| `/seo-report` (`client`) | Progress report; `client` gives a short Bulgarian version | No |

Or just ask: "use the seo-growth-agent to …". `seo-verifier` is a read-only second opinion.

Without Claude:

```bash
npm run seo:check          # static, under a second, no dependencies
npm run seo:check:live     # plus production status codes, redirects, staging noindex

# rendered-page check: needs `npm install` and Chrome (set PUPPETEER_EXECUTABLE_PATH if Puppeteer has none)
PORT=3217 node serve.mjs          # terminal 1
npm run seo:check:browser         # terminal 2
```

There is no CI. Run `npm run seo:check` before every merge to `main`, because a merge deploys.

## What is where

| File | Contents | Committed? |
|---|---|---|
| `business-profile.md` | Verified facts and open questions | Yes |
| `search-strategy.md` | Where growth can come from | Yes |
| `keyword-map.md` | Query groups mapped to the page | Yes |
| `competitors.md` | Who else appears in Plovdiv results | Yes |
| `baseline.md` | Scoring method and lab measurements | Yes |
| `opportunities.md` | Open backlog | Yes |
| `implementation-log.md` | What changed, why, how to undo | Yes |
| `source-register.md` | What was researched and what was rejected | Yes |
| `private/` | Search Console data, account observations, owner checklist, reports | **No** (git-ignored) |

`private/` exists only on this computer. Back it up if it matters.

The agent, commands and rule live in `.claude/`, which this repo git-ignores by policy, so they are local too. To share them through git, un-ignore `.claude/agents`, `.claude/skills` and `.claude/rules`.

`docs/` and `scripts/` are excluded from the Vercel deploy.

## Relationship to the SEO Assistant project

`~/Documents/Projects OS/Softwares/SEO Assistant` already holds lineage records (`SEO-F-*`, `SEO-R-*`) and monitoring for this site. This setup is the in-repo layer: it knows the code and makes changes. It does not write into that project. Commit messages here may cite its IDs.
