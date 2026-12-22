# TARA-LETS TSV maker guide

One file is one topic. Start from `data/template.tsv`.

## Columns

| Column | Fill in |
|---|---|
| Item No. | 1, 2, 3 ... |
| Cognitive Level | `LOTS` or `HOTS` |
| Question | Required |
| Keyword/Concept/Idea | The idea being tested, shown after answering |
| Option A to Option D | Required, four different choices |
| Correct Answer | `A`, `B`, `C` or `D` |
| Rationale: Option A to D | Fill in **only** the correct option's column |
| Subject | Tag shown on the question |
| Flashcard Front / Back | LOTS only, blank for HOTS. Front: the question as a statement with `_____`. Back: answer and rationale |
| Hint/Clue | Optional. Shown on request in Practice and Fast Drills. Blank crosses out one wrong choice |

## Make one in Google Sheets

1. Open `data/template.tsv` in Google Sheets (File → Import → Upload).
2. Replace the sample rows. Keep the header row.
3. File → Download → Tab-separated values (.tsv).
4. Name it `Category-Topic.tsv`, for example `GenEd-Rizal.tsv`. Categories: `GenEd`, `ProfEd`, `EngMajor`.
5. On GitHub, upload it into `data/` and commit.

## Rules

- Spread correct answers across A to D.
- Aim for about 70% LOTS and 30% HOTS in new sets.

- No tabs or line breaks inside a cell.
- A hint must not contain the answer.
- Don't write "Option B" or "Matches C" in explanations, because choices are shuffled.
- Editing a question's wording resets students' history for it.

## Prompt for an AI converter

> Convert these questions to tab-separated values with this exact header: (paste the header row). One line per question. Keep the wording and the answer key. Fill the rationale only for the correct option. Write a short hint that does not reveal the answer. List separately any key you think is wrong; do not change it.
