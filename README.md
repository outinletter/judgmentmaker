# Judgment Maker

Judgment Maker is a plain HTML, CSS, and JavaScript daily judgment-training app. It has no backend. Answers and self-scores are saved locally in the browser with `localStorage`.

## Files

- `index.html` contains the page structure.
- `style.css` contains the responsive editorial design.
- `app.js` loads questions, renders cards, and saves answers locally.
- `data/questions.json` contains the daily question sets.

## Update Questions Manually

Edit `data/questions.json`.

1. Add a new object at the beginning of the `days` array.
2. Set its `date` to `YYYY-MM-DD`.
3. Add five questions with these categories:
   - `Forecasting Question`
   - `Investment & Opportunity Recognition Question`
   - `Systems Thinking Question`
   - `Human Understanding / Ethics / Empathy Question`
   - `Life Strategy Question`
4. Set `currentDate` to the same date.

Each question should use this shape:

```json
{
  "id": "forecasting",
  "category": "Forecasting Question",
  "context": "Brief situation setup.",
  "question": "The key judgment prompt.",
  "assumptions": ["Assumption one.", "Assumption two.", "Assumption three."],
  "evidence": ["Evidence one.", "Evidence two.", "Evidence three."]
}
```

Keep `id` values stable for a given day because saved answers use `date + id` as the localStorage key.

## Future GitHub Actions Update

A future workflow can replace or edit `data/questions.json` daily. The app reads that file first, so no JavaScript change is needed if the JSON keeps the same structure.

## Local Use

For best results, serve the folder with any static server so `app.js` can fetch `data/questions.json`. If opened directly as a file, the app uses its built-in fallback question set.
