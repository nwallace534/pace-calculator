# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run compile        # compile TypeScript to dist/
npm run compile:clean  # clean and recompile
npm test               # compile, run jest, then lint
npm run lint           # gts lint
npm run fix            # gts fix (auto-fix lint issues)
```

To run a single test file:
```bash
npx jest test/calculator.test.ts
```

## Design Principles

The library is intentionally UI-agnostic and has no knowledge of any specific client. It must remain portable — the same package should work equally for a web app, an iOS app, or any other consumer without modification. Keep the public API general; never encode UI-specific assumptions into library logic.

Readability and simplicity take priority. The calculations involve subtle numerical relationships and unit conversions; the code must be easy for a human developer to follow and verify by inspection. Prefer one clear conversion path over multiple convenient shortcuts — consistency matters more than brevity here.

## Architecture

A pure TypeScript library with no runtime dependencies. All time values are converted to milliseconds as an intermediate unit before any calculation, then converted back to `{ hours, minutes, seconds, milliseconds }`. All distance values are converted to metres as an intermediate unit.

**Public API** (exported from `src/index.ts`):
- `calculatePace({ time, distance })` → `MultiPace` (per-km, per-mile, kph, mph)
- `calculateTime({ pace, distance })` → `Time`
- `calculateDistance({ pace, time })` → `Distance`
- `calculateSplits({ time, distance, splitInterval? })` → `Split[]`
- `getDistanceInAllUnits(distance)` → `DistanceInAllUnits`
- `getTimesForPace({ pace, distances? })` → `Record<string, Time>`

All functions validate inputs and throw `InvalidInputError` (from `src/error.ts`) for bad values before performing any calculation.

**Conversion constants** live in `src/conversion.constants.ts`. The single source of truth for distance conversion is `METER_YARD_RATIO` — every distance conversion ultimately passes through metres↔yards. This is deliberate: having one ratio means any floating-point imprecision is consistent and does not compound. Introducing additional direct conversion constants (e.g. a metres-per-mile constant) would create multiple independent paths between units, each with its own rounding characteristics, which could produce subtly inconsistent results. Do not add new conversion constants without a strong reason.

**Publishing**: compiled output goes to `dist/`. `pace-calculator-web` consumes the package via an `npm link` to the local directory during development; publish to npm for production use.

### Publishing layout — `rootDir` gotcha

`tsconfig.json` `rootDir: "src"` keeps the published package clean — **do not remove it.** It makes `tsc` emit a flat `dist/` (`dist/index.js`, matching `main`); without it TypeScript infers the root from all included files, re-nesting output under `dist/src/` and dragging test files into the package. Keep the build's `include` limited to `src/**/*.ts`; verify with `npm pack --dry-run`.
