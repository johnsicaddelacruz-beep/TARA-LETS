# TARA-LETS TSV maker guide

One file is one subtopic. One row is one question. Start from `data/template.tsv`.

## 1. Name the file

`Category-Topic--Subtopic.tsv`

Example: `EngMajor-Structure-of-English--Basic-Sentence-Patterns.tsv`

| Part | Rule |
|---|---|
| Category | `GenEd`, `ProfEd` or `EngMajor`. `EngMajor` files are locked; the others are open |
| Topic | Single hyphens between words |
| `--` | Two hyphens before the subtopic |
| Subtopic | Single hyphens between words |

A file without `--` still works, with no topic heading. Renaming a file resets students' history for it.

## 2. Fill in the 17 columns

| Column | What to type |
|---|---|
| Item No. | 1, 2, 3 ... |
| Cognitive Level | `LOTS` or `HOTS` |
| Question | Required |
| Hint/Clue | A nudge that does not reveal the answer. Shown in Practice and Fast Drills. If blank, one wrong choice is crossed out |
| Keyword/Concept/Idea | The idea being tested |
| Option A, B, C, D | Four different choices, without "A." in front |
| Correct Answer | `A`, `B`, `C` or `D` |
| Rationale: Option A, B, C, D | Explain in the correct option's column only. Leave the other three blank |
| Subject | Tag shown on the question |
| Flashcard Front | LOTS only: the question as a statement with `_____` |
| Flashcard Back | LOTS only: answer — rationale |

Flashcards use LOTS rows only, so leave both flashcard columns blank for HOTS. If they are blank on a LOTS row, the app uses the question and the answer with its rationale.

## 3. Make it in Google Sheets

1. File → Import → Upload `template.tsv`, with Tab as the separator.
2. Keep the header row and replace the sample rows.
3. File → Download → Tab-separated values (.tsv).
4. Rename the file as in step 1.
5. On GitHub, upload it into `data/` and commit. The question list is rebuilt on deploy.

## 4. Check before uploading

- Correct answers are spread across A to D.
- About 70% LOTS and 30% HOTS in new sets.
- No tabs or line breaks inside a cell.
- No repeated questions or choices.
- Explanations never mention option letters, because choices are shuffled.
- Editing a question's wording resets students' history for it.

## 5. AI converter prompt

Copy this, then paste your questions under it.

```
Convert my questions to tab-separated values. First line is this header, with tabs between names:
Item No. | Cognitive Level | Question | Hint/Clue | Keyword/Concept/Idea | Option A | Option B | Option C | Option D | Correct Answer | Rationale: Option A | Rationale: Option B | Rationale: Option C | Rationale: Option D | Subject | Flashcard Front | Flashcard Back
(The | marks show where the tabs go.)
Rules: one line per question, no line breaks inside a cell. Keep my wording and answer key.
Cognitive Level is LOTS or HOTS. Write a hint that does not reveal the answer.
Fill the rationale only for the correct option. Subject is the subtopic.
For LOTS, Flashcard Front is the question as a statement with _____, and Flashcard Back is "answer — rationale". For HOTS, leave both blank.
Do not change a key you think is wrong; list it separately after the data.
```
