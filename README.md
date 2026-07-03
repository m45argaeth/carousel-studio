# 🎬 Carousel Studio

> Proyektor slide carousel Instagram — bikin konten profesional dalam hitungan menit.

**Live:** [carousel-studio-omega-rose.vercel.app](https://carousel-studio-omega-rose.vercel.app)

---

## ✨ Fitur

### Inti
- **Multi-project** — bikin & kelola banyak carousel sekaligus
- **Auto-save** — semua perubahan otomatis tersimpan di IndexedDB
- **Export PNG** — download per-slide, 1080×1350px (rasio 4:5)
- **Export ZIP** — download semua slide sekaligus sebagai ZIP

### Layout & Desain
- **5 layout tersedia:**
  - ⬇️ **Default** — teks di bawah, style klasik
  - ◧ **Split: Teks Kiri** — 60% teks kiri, 40% gambar kanan
  - ◨ **Split: Teks Kanan** — 40% gambar kiri, 60% teks kanan
  - ⊡ **Centered** — teks di tengah, big typography
  - ⊞ **Overlay** — full gambar bg, teks di bawah dengan gradient
- **3 font pairs:** Editorial (Fraunces), Modern (Space Grotesk), Bold Impact (Bebas Neue)
- **12 warna preset** + custom color picker
- **Upload gambar** — jadikan foto sebagai background atau split image
- **Watermark** — tambahin @username di tiap slide

### Template
- 📋 **Tips & Tricks** — carousel edukatif
- 💬 **Quote / Inspirasi** — slide quote
- 🔄 **Before / After** — perbandingan
- 📊 **Statistik / Data** — highlight angka
- 📝 **Blank Canvas** — mulai dari nol

### Produktivitas
- **Drag-and-drop** — geser frame di reel buat reorder
- **Preview mode** — swipe kayak beneran di Instagram
- **Caption generator** — auto-generate caption dari isi carousel
- **Keyboard nav** — panah kini/kanan buat geser slide
- **Watermark per slide** — tambahin branding

### Mobile
- ✅ Fully responsive — works di semua ukuran layar
- ✅ Sidebar collapse — slide-out overlay di mobile
- ✅ Bottom sheet dialogs — native mobile feel
- ✅ Touch targets 44px+ — comfortable tap
- ✅ Safe area support — iPhone notch/dynamic island

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State | Zustand |
| Persistence | Dexie.js (IndexedDB) |
| Drag & Drop | @hello-pangea/dnd |
| Export | html2canvas + JSZip |
| Fonts | Google Fonts (Fraunces, Inter, IBM Plex Mono, Space Grotesk, Bebas Neue) |
| Deploy | Vercel |

---

## 📁 Project Structure

```
carousel-studio/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout + fonts
│   │   ├── page.tsx            # Dashboard (multi-project)
│   │   ├── globals.css         # Global styles + Tailwind
│   │   └── studio/
│   │       └── [id]/
│   │           └── page.tsx    # Editor page
│   ├── components/
│   │   └── (shared components)
│   ├── lib/
│   │   ├── db.ts              # Dexie IndexedDB layer
│   │   ├── store.ts           # Zustand state management
│   │   ├── export.ts          # PNG + ZIP export logic
│   │   └── templates.ts       # Pre-built carousel templates
│   └── types/
│       └── index.ts           # TypeScript interfaces
├── public/
├── next.config.ts
├── tailwind.config.ts
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm, yarn, or pnpm

### Install

```bash
git clone https://github.com/m45argaeth/carousel-studio.git
cd carousel-studio
npm install
```

### Development

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

### Build

```bash
# Note: Use webpack on Android/ARM64
npx next build --webpack

# Or on standard platforms
npm run build
```

### Deploy to Vercel

```bash
vercel deploy --prod
```

---

## 📖 Cara Pakai

### 1. Buat Project Baru
- Klik **"+ New"** di dashboard
- Pilih template atau blank
- Masukkan nama project

### 2. Edit Slides
- **Sidebar kiri:** edit teks, warna, font, layout
- **Stage tengah:** preview live di phone frame
- **Filmstrip:** drag buat reorder, tap buat switch slide

### 3. Pilih Layout
Klik icon layout di sidebar:
- ⬇️ Default — teks di bawah
- ◧ Split Left — teks kiri, gambar kanan
- ◨ Split Right — gambar kiri, teks kanan
- ⊡ Centered — teks di tengah
- ⊞ Overlay — gambar full bg

### 4. Upload Gambar
- **BG Image:** background full slide
- **Split Image:** gambar untuk area split (kiri/kanan)

### 5. Export
- **Export PNG:** download slide aktif
- **Export ZIP:** download semua slide sekaligus

### 6. Preview
- Klik **"Preview"** buat lihat swipe mode
- Geser kiri/kanan buat navigate

### 7. Generate Caption
- Klik **"Caption"** buat auto-generate caption
- Copy paste ke Instagram

---

## 🎨 Design System

### Warna

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-bg-primary` | `#121110` | Page background |
| `--color-bg-secondary` | `#1B1917` | Sidebar, panels |
| `--color-bg-elevated` | `#221F1C` | Cards, inputs |
| `--color-border` | `#33302B` | Borders, dividers |
| `--color-text-primary` | `#F3EFE6` | Headings, primary text |
| `--color-text-secondary` | `#9B9488` | Body, descriptions |
| `--color-accent` | `#F2A93C` | CTAs, active states |
| `--color-danger` | `#E27070` | Delete, warnings |

### Typography

| Role | Font | Weight |
|------|------|--------|
| Display | Fraunces | 700 |
| Body | Inter | 400, 500 |
| Mono/Labels | IBM Plex Mono | 400, 500, 600 |

### Spacing
- Base unit: 4px
- Scale: 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32

---

## 🔧 Configuration

### Font Pairs

Edit `src/types/index.ts` untuk menambah font pair:

```typescript
export const FONT_PAIRS = [
  { id: 'editorial', heading: 'Fraunces', body: 'Inter', label: 'Editorial' },
  { id: 'modern', heading: 'Space Grotesk', body: 'Inter', label: 'Modern' },
  { id: 'bold', heading: 'Bebas Neue', body: 'Inter', label: 'Bold Impact' },
] as const;
```

### Preset Colors

Edit `src/types/index.ts` untuk menambah warna:

```typescript
export const PRESET_COLORS = [
  '#241E33', '#3457D5', '#F5B700', '#FF3D77', '#14171A', '#FAFAF8',
  // ... tambah warna di sini
];
```

### Templates

Edit `src/lib/templates.ts` untuk menambah template:

```typescript
export const TEMPLATES: Template[] = [
  {
    id: 'my-template',
    name: 'My Template',
    description: 'Deskripsi template',
    slides: [
      { bg: '#241E33', textColor: 'light', heading: '...', subtext: '...', layout: 'centered', fontFamily: 'Fraunces' },
      // ... tambah slides
    ],
  },
];
```

---

## 📱 Browser Support

| Browser | Status |
|---------|--------|
| Chrome 90+ | ✅ Full support |
| Safari 14+ | ✅ Full support |
| Firefox 90+ | ✅ Full support |
| Edge 90+ | ✅ Full support |
| Mobile Chrome | ✅ Responsive |
| Mobile Safari | ✅ Responsive + safe area |

---

## ⚠️ Known Limitations

1. **Export depend on html2canvas** — beberapa efek CSS mungkin beda rendering
2. **Font loading** — export butuh font ke-load dulu (biasanya fine)
3. **Base64 images** — gambar disimpan di IndexedDB, bisa besar untuk banyak slide
4. **No cloud sync** — data lokal di browser, belum ada backend

---

## 🗺 Roadmap

- [ ] Brand presets (simpan palet + font combo)
- [ ] Cloud sync & collaboration
- [ ] Custom font upload
- [ ] More templates per niche
- [ ] Animation/transitions between slides
- [ ] Social media scheduling integration
- [ ] AI caption generator
- [ ] Batch export dengan custom resolution

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

---

## 📄 License

MIT License — feel free to use dan modify.

---

## 🙏 Credits

- [Next.js](https://nextjs.org/) — React framework
- [Tailwind CSS](https://tailwindcss.com/) — Utility-first CSS
- [Dexie.js](https://dexie.org/) — IndexedDB wrapper
- [html2canvas](https://html2canvas.hertzen.com/) — Screenshot library
- [JSZip](https://stuk.github.io/jszip/) — ZIP creation
- [Framer Motion](https://www.framer.com/motion/) — Animations (planned)

---

<div align="center">

**Made with ❤️ for content creators**

[carousel-studio-omega-rose.vercel.app](https://carousel-studio-omega-rose.vercel.app)

</div>
