# MekCalc

Calculators for building 4-stroke motorcycle engines: displacement, gasket volume, static and dynamic compression, camshaft timing, piston speed, injector size and top speed.

Every calculator shares one engine spec, so a bore or stroke entered once is used everywhere.
The spec is kept in the browser and survives a reload.
Signing in with Google adds named engines, stored in Firestore.
One saved engine holds the measurements of every calculator.

## Development

```sh
npm install
npm run dev
```

The calculators work without any configuration.
To enable sign-in and saving, copy `.env.example` to `.env.local` and fill in the Firebase web app credentials.
Saving then uses that Firebase project, including on `localhost`.

| Command             | Purpose                    |
| ------------------- | -------------------------- |
| `npm run dev`       | Start the development server |
| `npm run build`     | Build for production       |
| `npm run lint`      | Lint the source            |
| `npm run typecheck` | Check types                |

## Structure

- `src/lib/formulas.ts` holds the engine math as pure functions without rounding.
- `src/store/spec.ts` holds the shared engine spec and the saved engine it was opened from.
- `src/store/auth.ts` remembers the account and what the user wanted to do before signing in.
- `src/lib/engines.ts` reads and writes saved engines under `users/{id}/engines`.
- `src/calculators/definitions.ts` declares the fields, limits and results of each calculator.
- `src/calculators/views` pairs each definition with its drawing.
- `src/components/figures` contains the drawings.

To add a calculator, add its measurements to the spec, declare a definition, and render `CalculatorPage` from a new route.

The spec keys are the field names of saved engines, so renaming one breaks existing saves.
Before whole engines could be saved, each calculator had its own Firestore collection.
A calculator's `collection` and its fields' `key` exist to read those older saves.
