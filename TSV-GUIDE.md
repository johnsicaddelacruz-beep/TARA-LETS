# TARA-LETS TSV maker guide

One file is one subtopic. One row is one question. Start from `data/template.tsv`.

## Question structure

**Four-option multiple choice.** Each item has a stem (a direct question, incomplete statement or situational problem) and four choices, A to D.

**Difficulty**, mapped to Bloom’s Taxonomy in the board’s Table of Specifications (TOS). A typical mix:

| Difficulty | Bloom’s level | Share | Cognitive Level column |
|---|---|---|---|
| Easy | Remembering, Understanding | 30% | `LOTS` |
| Moderate | Applying, Analyzing | 50% | `LOTS` for Applying, `HOTS` for Analyzing |
| Difficult | Evaluating, Creating | 20% | `HOTS` |

Check the current PRC TOS for your subject, since the mix can differ.

**Item styles**

- **Direct recall or conceptual:** definitions, laws, formulas and principles.
- **Situational or case-based:** a realistic professional scenario needing ethical or technical judgment.
- **Problem-solving or computational:** multi-step calculations using formulas or standards.
- **Negative or best-answer:** stems with EXCEPT, NOT, MOST likely or BEST action, where more than one choice may seem plausible.

## 1. Put the file in its folder

| You have | Path |
|---|---|
| A topic only | `data/GenEd/PH-History.tsv` |
| A topic with subtopics | `data/GenEd/Mathematics/Algebra.tsv` |

Categories are `GenEd`, `ProfEd` and `EngMajor` (locked). Use hyphens between words.

`General.tsv` inside a topic folder keeps the history of the old topic-only file. When a topic gets subtopics, move `Mathematics.tsv` to `Mathematics/General.tsv`. Changing the category, topic or subtopic spelling resets history.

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
4. Name the file as in step 1.
5. On GitHub, upload it into its folder under `data/` and commit. The question list is rebuilt on deploy.

## 4. Check before uploading

- Correct answers are spread across A to D.
- Difficulty mix is about 30% easy, 50% moderate, 20% difficult.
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
Each item is four-option multiple choice. Mix about 30% easy (remember, understand), 50% moderate (apply, analyze), 20% difficult (evaluate, create). Vary recall, situational, computational and best-answer or EXCEPT stems.
Cognitive Level is LOTS (remember, understand, apply) or HOTS (analyze, evaluate, create). Write a hint that does not reveal the answer.
Fill the rationale only for the correct option. Subject is the subtopic.
For LOTS, Flashcard Front is the question as a statement with _____, and Flashcard Back is "answer — rationale". For HOTS, leave both blank.
Do not change a key you think is wrong; list it separately after the data.
```
