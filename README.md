# Luiso.ai

React landing page for Luiso, the AI-powered curated concierge.

## Branches

| Branch | What happens |
| --- | --- |
| `devel` | Day-to-day work. Pushing here does not change a public site. |
| `stage` | Merging here publishes the client review site at `https://stage.luiso.ai`. |
| `master` | Merging here publishes the live site at `https://luiso.ai`. |

Work lands on `devel` first. Merge `devel` into `stage` when the client should review. After they approve, merge `stage` into `master`.

## Local

```bash
npm install
npm run dev
```

## GoDaddy DNS

The sites are hosted on GitHub Pages. In the GoDaddy DNS panel for `luiso.ai`, add:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `faizan0273.github.io` |
| CNAME | `stage` | `faizan0273.github.io` |

Remove any existing A, AAAA, or CNAME records on `@`, `www`, or `stage` that point somewhere else. GitHub issues the HTTPS certificates after these records propagate.
