---
title: Technical SEO basics: what to check first
description: A plain-English guide to the technical SEO checks that matter most for a small business website, in the order I'd work through them.
date: 2026-11-23
tags: Technical
tool: /tools/seo-checklist/
toolText: Work through these checks with the free technical SEO checklist.
---
Technical SEO sounds intimidating, but for most small business sites a handful of checks catch the majority of problems. Here's the order I'd work through them.

## 1. Can Google find and crawl your pages?

If Google can't reach a page, nothing else about that page matters.

- Open `yoursite.com/robots.txt` and make sure it doesn't block important pages, or the CSS and JavaScript files your pages need.
- Check you have an XML sitemap and that it's submitted in Google Search Console.
- Look at the Pages report in Search Console for pages that are "Crawled, currently not indexed" or "Discovered, currently not indexed".


![Bishwajit sitting on a rock by the sea, smiling, wearing sunglasses](/img/about-rocks.jpg)

## 2. Are the right pages indexable?

- Make sure important pages return a 200 status and don't carry a stray `noindex` tag. This happens more often than you'd think after a site launch.
- Check canonical tags. Each page should point to its preferred version.
- Fix redirect chains. A page that redirects to a page that redirects again wastes crawl effort and slows people down.

## 3. Is the site fast and usable on a phone?

Most searches happen on mobile, so test there first.

- Check Core Web Vitals in Search Console and PageSpeed Insights. Focus on the main templates, such as the homepage, a service page and a blog post.
- Compress and correctly size images. Large images are the most common cause of slow pages.
- Make sure text is readable and buttons are easy to tap.

## 4. Are your pages clear to search engines?

- Give each page a unique title tag and meta description.
- Use one clear H1 per page and a sensible heading structure.
- Link important pages together with descriptive anchor text.

## 5. Add structured data where it helps

Schema markup helps search engines understand your pages. For many small businesses, LocalBusiness, Organization, Article and FAQ markup are a good start. Validate it with Google's Rich Results Test, and only mark up content that's visible on the page.

## What to do with the results

Don't try to fix everything at once. List the issues, then rank them by how many pages they affect and how much they could be holding back traffic. Fix the crawling and indexing problems first, then speed, then the finer on-page details.

If you'd like a second pair of eyes, a [technical SEO audit](/services/#technical) gives you a prioritised fix list you can hand to your developer.
