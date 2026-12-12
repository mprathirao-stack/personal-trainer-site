# One-pager: personal trainer website

## Problem

A personal trainer who teaches four disciplines (dance, weight lifting, swimming and Pilates) needs a website that explains what she teaches and what everything costs. Her prices are complicated: drop-in classes, packs of one class, and monthly packages that mix disciplines. On most small-business sites that information is missing, out of date, or stuck in an image, so people message to ask and AI assistants can't answer for them.

## Users

- **New clients** comparing trainers: what does she teach, is it for beginners, what does it cost to start?
- **Current clients** choosing between a pack, a package or unlimited.
- **AI assistants and search engines** answering questions such as "beginner adult swim lessons in Chicago" or "Pilates class packs under $25 a class".

## Success measures

| Measure | Target | Now |
|---|---|---|
| Lighthouse (mobile), every page | 95+ performance, 100 accessibility, best practices, SEO | 100 on all four, all 8 pages |
| Accessibility violations (axe, desktop and phone) | 0 | 0 |
| Prices that disagree between HTML, Markdown and JSON | 0 (tested) | 0 |
| Pages readable as plain Markdown | All | All 8 |

## Scope

- Home, one page per discipline, prices, about, booking information, 404.
- Every class with format, length, group size and drop-in price.
- Class packs and mixed packages with calculated savings; unlimited group membership with its break-even point.
- Files for AI assistants: `llms.txt`, `llms-full.txt`, Markdown copies, `pricing.json`, JSON-LD.

## Non-goals (for now)

- Online booking and payment. A real trainer would link a booking tool; this demo says booking is not live.
- A timetable. Class times change often and belong in the booking tool.
- A content management system. Prices change a few times a year; editing one TypeScript file and redeploying is enough.
