# 🎨 Pixel Painter

A minimalist 32×32 pixel art canvas that exports to raw ASCII text files. Paint with dark (`#`), gray (`.`), or blank (space) pixels, then save your creation as a `.txt` file you can paste anywhere.

## ✨ Features

- **32×32 pixel grid** — click and drag to paint
- **4 tools** — Dark (`#`), Gray (`.`), Erase (space), Invert
- **Export to ASCII** — downloads `art.txt` with character-based representation
- **Import from ASCII** — upload a `.txt` file to reconstruct the grid
- **Keyboard shortcuts** — `1-4` for tools, `Ctrl+E` export, `Ctrl+I` import
- **Responsive layout** — works on desktop and touch devices
- **Zero dependencies** — pure HTML, CSS, and vanilla JavaScript

## 🚀 How to Run

1. Clone or download this repository
2. Open `index.html` in any modern browser
3. Start painting!

No build tools, no frameworks, no setup required.

## 📁 Project Structure
```
pixel-painter/
├── index.html # Single-file application (HTML + CSS + JS)
├── README.md # You are here
└── assets/
└── favicon.ico # Optional tiny pixel icon
```


## 🎮 Usage Guide

### Painting
- **Select a tool** from the palette or press `1`–`4`
- **Click or drag** on the grid to paint cells
- **Invert tool** flips pixels (blank → dark, dark → blank)

### Exporting
- Click **"Export ASCII"** or press `Ctrl+E`
- Saves `art.txt` to your downloads folder
- Dark pixels → `#` | Gray pixels → `.` | Empty → space

### Importing
- Click **"Import ASCII"** or press `Ctrl+I`
- Select a valid `.txt` file (32 lines, max 32 characters each)
- Grid is reconstructed from the ASCII characters

### Clearing
- Click **"Clear"** to reset the entire canvas (requires confirmation)

## 🎯 ASCII Format

The exported text file uses 3 characters:
- `#` — Dark pixel
- `.` — Gray pixel  
- ` ` (space) — Empty pixel

Each line is exactly 32 characters long, producing a 32-line file.

## 🛠️ Technical Notes

- Grid state stored as a 2D array (32×32) in JavaScript
- Cell values: `0` = empty, `1` = dark, `2` = gray
- No canvas or image processing — pure DOM manipulation
- Touch events handled for mobile drawing support
- Keyboard shortcuts with modifier keys for power users

## 📝 License

Feel free to use, modify, and share. Attribution appreciated but not required. MIT License

---

**Built for fun and ASCII art. Enjoy pixel painting! 🖌️**