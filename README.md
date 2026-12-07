# Claude Architect Certification Study Lab

Independent preparation for **Claude Certified Architect – Foundations (CCAR-F)** and **Claude Certified Architect – Professional (CCAR-P)**. This is not an Anthropic or Pearson publication, and nothing here grants exam access, represents actual exam questions, or predicts a passing score.

## Start here

1. **Open the [study app source](dist/)** offline. Download the repository, then run `python3 -m http.server 8000 --directory dist` from the project root and open `http://localhost:8000`. No account, API key, or model usage is required. Progress is saved only in your browser.
2. **Take Professional Form A blind.** It has 19 original scenario questions and a 33-minute timer. Review by domain, study the weaker areas, then take Form B (20 questions, 35 minutes). Keep the answer sheets closed until after your diagnostic. These are mini-assessments, not full-length exams.
3. **Practice with [the workbook](workbook/Claude_Architect_Research.xlsx)**, the [Professional artifact labs](dist/pro-artifacts.md), and the built-in study plans. The 15 workbook tabs cover all 39 Professional and 30 Foundations objectives, source references, lab plans, and answer explanations.
4. **Check [the official sources](references/SOURCES.md)** before booking. This collection distinguishes the Professional guide effective December 7, 2026 from the preceding version. Exam registration is separate from these materials.

## What’s included

| Material | Location |
|---|---|
| 130 original warm-ups, 60 Foundations and 70 Professional | [Text banks](source/) and the study app |
| 46 Professional artifact-based cases, including teaching examples | [Case data](dist/pro-cases.js) |
| 50 flashcards, 12 baseline labs, 7 advanced labs, plans and crosswalk | Study app, workbook and [lab fixtures](dist/pro-artifacts.md) |
| Synthetic Python intake capstone | [intake-lab.py](dist/intake-lab.py) |
| Historical versions of the starter site | [Archive](archive/) |

Earlier versions are included for reference; use the current app for the expanded Professional course. This public collection omits original screenshots, private correspondence, personal study history, and copied official or commercial materials. The workbook replaces private app links with public references.

## Verify or contribute

Run `python3 dist/intake-lab.py` for the capstone smoke checks and `node test-professional.cjs` for the advanced bank and UI logic. Regenerate the warm-up bank after editing its source with `python3 make-bank.py`.

Corrections to original materials and links are welcome. Don’t post actual exam questions, restricted course content, credentials, or client data.
