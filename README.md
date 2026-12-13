# Type or Die

Stránka na učení psaní všemi deseti na iPadu s **českou klávesnicí (QWERTZ, Magic Keyboard)**.

- 14 lekcí: od základní řady (A S D F / J K L Ů) až po háčky a čárky
- Volné psaní: české nebo anglické texty, měří rychlost (WPM) a přesnost
- Klávesnice na obrazovce ukazuje, kterou klávesu zmáčknout a kterým prstem
- Styl: temný horor, každá lekce = jedna úroveň sestupu do podsvětí
- Obrázky vygenerované v Higgsfieldu (`img/`)

## Spuštění

Je to čistý statický web, nic se neinstaluje.

```bash
python3 -m http.server 8000
# pak otevři http://localhost:8000
```

## Soubory

| Soubor | Co dělá |
|---|---|
| `index.html` | kostra stránky |
| `style.css` | vzhled |
| `js/layout.js` | česká klávesnice iPadu, prsty, převod znak → klávesy |
| `js/lessons.js` | 14 lekcí |
| `js/texts.js` | česká slova a texty CZ / EN |
| `js/app.js` | obrazovky, generátor cvičení, psaní, statistiky |

Postup se ukládá jen v prohlížeči (localStorage).
