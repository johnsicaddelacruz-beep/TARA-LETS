# TARA-LETS! Design System (`DESIGN.md`)

## Mode & Purpose
- **Primary Mode:** Operate (offline-first LET board exam study app, analytics dashboard, and classroom Studio).
- **Guiding Principle:** Calm, scannable precision so the interface disappears into the review session.

## Color Tokens (Single 224° Navy Hue)
### Light Theme (Flat, Zero-Shadow)
- `--flat-bg`: `#F3F5FB` (canvas)
- `--flat-surface`: `#FFFFFF` (cards, bars, dialogs)
- `--flat-soft`: `#E9EEF8` (hover & secondary fills)
- `--flat-border`: `#D2DAEC` (1px hairline structure)
- `--flat-text`: `#0F1B3D` (primary ink, >14:1 contrast)
- `--flat-muted`: `#4A5678` (secondary ink, >7:1 contrast)
- `--flat-navy`: `#0F1B3D` (primary action background in light mode)
- `--flat-yellow`: `#FACC15` (brand accent & active selection)
- `--flat-shadow` / `--flat-shadow-raised`: `none`

### Dark Theme (Navy-Tinted Depth)
- `--flat-bg`: `#0A1128`
- `--flat-surface`: `#121C3A`
- `--flat-soft`: `#19264D`
- `--flat-border`: `#28396B`
- `--flat-text`: `#F1F4FF`
- `--flat-muted`: `#A3B1D6`
- `--flat-shadow`: `0 4px 18px rgba(5, 10, 30, 0.44)`
- `--flat-shadow-raised`: `0 14px 32px rgba(5, 10, 30, 0.62)`

### Semantic States
- Success: `--ok` / `--okbg`
- Error: `--bad` / `--badbg`
- Warning: `--warn` / `--warnbg`

## Typography & Reading Measure
- Font family: `Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- Headings: `text-wrap: balance`, `font-weight: 700`, tighter tracking (`-0.015em`), more space above than below.
- Reading prose (`.qtext`, `.rat p`): `max-width: 68ch`, `text-wrap: pretty`, `hanging-punctuation: first last allow-end`.
- Code, timers, & metrics: `font-variant-numeric: slashed-zero tabular-nums`.
- Minimum weight on small/muted labels: `500` (no thin small text).

## Layout, Motion & Craft Rules
- Full-height viewports use `svh` units; `overflow-x: clip` prevents horizontal page scroll.
- Action buttons stay on one line (`white-space: nowrap`); answer options wrap naturally.
- Focus rings (`2.5px solid var(--flat-ring)`) are preserved on every interactive control.
- Full subtle borders and soft semantic tints replace one-sided accent bars on rounded cards.
- Native browser surfaces (`::selection`, `accent-color`, `caret-color`, scrollbars) are themed from the palette.
- All animations run at 60fps on GPU-composited properties and honor `prefers-reduced-motion`.
