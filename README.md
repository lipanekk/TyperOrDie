# Type or Die

A touch-typing trainer for an iPad with a **Czech keyboard (QWERTZ, Magic Keyboard)**.

- 14 lessons, from the home row (A S D F / J K L Ů) up to Czech háčky and čárky
- **Text: CZ / EN** switch in the top bar: lessons 1–12 and free typing use Czech or English words. Lessons 13–14 always use Czech words.
- Free typing: race a word count (10 / 25 / 50 / 100) or the clock (15 / 30 / 60 / 120 s)
- After every run a chart shows your WPM, raw speed and errors second by second, plus your most missed keys
- A black on-screen keyboard lights the next key and names the finger above it. Two hands show a glowing dot on that fingertip.
- **Type the Code**: copy short Python programs plus a sentence about what they do. Enter works, the indent is filled in for you, and characters like `[ ] { } # '` show the Option key. Mode **Copy** (copy both) or **From memory** (type the code, then write the sentence yourself and compare). Czech or English sentences follow the CZ / EN switch.
- Home is two big buttons: Type or Die and Type the Code
- Style: dark pixel-arcade horror, each lesson is a level deeper into the underworld
- Images generated in Higgsfield (`img/`)

## Run it

It is a plain static site. Nothing to install.

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Files

| File | What it does |
|---|---|
| `index.html` | page shell, top bar, fonts |
| `style.css` | look: keyboard, hands, typing box, result card and chart |
| `js/layout.js` | Czech iPad keyboard, fingers, character → keys |
| `js/lessons.js` | the 14 lessons |
| `js/code.js` | the Python tasks for Type the Code |
| `js/texts.js` | Czech and English words and texts |
| `js/app.js` | screens, drill generator, typing engine, free typing modes, chart |

Progress is saved only in the browser (localStorage).

`#keytest` is a small page to check which character an Option key combination types on your keyboard. If a symbol is wrong, fix `OPTION_CHARS` in `js/layout.js`.
