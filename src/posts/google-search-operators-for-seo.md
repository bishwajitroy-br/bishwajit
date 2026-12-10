---
title: Google search operators every SEO should know
description: A practical list of Google search operators for checking indexation, finding thin content, auditing competitors and spotting problems fast.
date: 2026-11-25
tags: Research, Technical
tool: /tools/search-operators/
toolText: Build these queries from a simple form instead of typing them by hand.
---
Search operators are small commands you type into Google to get precise results. They save hours during audits, and you don't need a paid tool to use them.

Google doesn't guarantee operator results are complete, so treat them as quick checks, not final proof. Use Search Console for the official picture.

## Check what Google has indexed

- `site:example.com` shows pages Google has indexed for a domain. The count is an estimate.
- `site:example.com/blog/` narrows it to one section.
- `site:example.com -inurl:www` can help you spot stray subdomains or duplicate versions.


![Bishwajit sitting on a rock by the sea, smiling, wearing sunglasses](/img/about-rocks.jpg)

## Find thin or problem pages

- `site:example.com intitle:"page not found"` finds soft 404 pages that are still indexed.
- `site:example.com inurl:?` surfaces parameter URLs that may create duplicates.
- `site:example.com "lorem ipsum"` finds placeholder text that was never replaced.

## Find specific file types

- `site:example.com filetype:pdf` lists indexed PDFs.
- `site:example.com filetype:xlsx` can reveal spreadsheets you didn't mean to publish.

## Research competitors

- `site:competitor.com intitle:"guide"` shows how they structure guide content.
- `"competitor name" -site:competitor.com` finds mentions of the brand on other sites, including link opportunities.
- `related:competitor.com` was removed by Google, so use a tool like Ahrefs for similar sites.

## Catch scraped content

Copy a distinctive sentence from your page, wrap it in quotes and search it. If other sites show up, your content may be copied.

## Tips

1. Don't put a space between the operator and the value: `site:example.com`, not `site: example.com`.
2. Combine operators to go deeper: `site:example.com inurl:blog intitle:seo`.
3. Use quotes for exact phrases and a minus sign to exclude words.
