# ghalmas.dev

Portofolio statis Ghalmas Shanditya Putra Agung, Senior Backend Engineer di Sidoarjo. Halaman utamanya bercerita tentang pengalaman kerja lewat ilustrasi SVG yang digerakkan scroll dan dijahit oleh satu benang merah. Ada juga halaman CV yang bisa dicetak.

Dibangun dengan Astro 7 dan TypeScript strict. Hasil build berupa HTML, CSS, dan JavaScript statis di `dist/`, tanpa server, database, atau framework UI di sisi klien. Teks situs berbahasa Inggris; dokumentasi ini berbahasa Indonesia.

Repositori: <https://github.com/ghalmasshandityaaa/ghalmas.dev>

## Daftar isi

- [Fitur](#fitur)
- [Tech stack](#tech-stack)
- [Prasyarat](#prasyarat)
- [Quick start](#quick-start)
- [Script](#script)
- [Environment](#environment)
- [Arsitektur](#arsitektur)
- [Struktur direktori](#struktur-direktori)
- [Konvensi kode](#konvensi-kode)
- [Cara kerja ilustrasi scroll](#cara-kerja-ilustrasi-scroll)
- [Mengubah konten](#mengubah-konten)
- [Menambah plate atau feature](#menambah-plate-atau-feature)
- [Testing](#testing)
- [Kualitas kode dan Git hooks](#kualitas-kode-dan-git-hooks)
- [Aksesibilitas dan performa](#aksesibilitas-dan-performa)
- [Mencetak CV](#mencetak-cv)
- [Privasi](#privasi)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Lisensi](#lisensi)

## Fitur

**Halaman utama (`/`)**

- Hero dengan nama, jabatan, dan jam lokal Sidoarjo (WIB).
- _Overture_: lembaran kawat SVG yang membuka saat di-scroll dan bisa ditarik dengan mouse.
- _Journey_: lima bab kerja (Phillip Sekuritas, Aizen, NRI, Dinotis, GreatDay HR), masing-masing dengan ilustrasi sendiri dan _Engineering notes_ yang bisa dibuka.
- Pilihan .NET atau Rust pada bab Phillip Sekuritas. Grafik candlestick-nya menunjukkan sejauh mana pemrosesan pada menit keempat; Rust terpilih sejak awal.
- _Scope_: satu gambar garis untuk tiga bidang pekerjaan di NRI (Backend APIs, Cloud infrastructure, DevOps & CI/CD). Bentuknya berubah saat di-scroll atau saat bidangnya dipilih.
- Benang merah yang tersambung dari hero sampai footer.
- Footer kontak berisi tautan LinkedIn dan GitHub.

**Halaman CV (`/cv/`)**

- Seluruh riwayat kerja dan pendidikan.
- Tombol cetak atau simpan sebagai PDF dengan stylesheet cetak khusus.

**Di seluruh situs**

- Navigasi dengan menu _Work_ (lima pekerjaan terbaru), skip link, meta SEO, canonical URL, dan Open Graph.
- Tetap terbaca tanpa JavaScript dan menghormati preferensi _reduced motion_.

## Tech stack

Kolom "Rentang" berasal dari `package.json`, kolom "Terkunci" dari `bun.lock`.

| Paket                                  | Rentang    | Terkunci  | Peran                              |
| -------------------------------------- | ---------- | --------- | ---------------------------------- |
| `astro`                                | `^7.5.4`   | `7.5.4`   | Static site generator              |
| `@fontsource-variable/instrument-sans` | `^6.0.0`   | `6.0.0`   | Font variabel yang di-host sendiri |
| `typescript`                           | `~6.0.3`   | `6.0.3`   | Type checking                      |
| `@astrojs/check`                       | `^0.9.12`  | `0.9.12`  | `astro check`                      |
| `@types/bun`                           | `^1.5.0`   | `1.5.0`   | Tipe untuk `bun:test`              |
| `eslint`                               | `^10.17.0` | `10.17.0` | Linter (flat config)               |
| `@eslint/js`                           | `^10.0.1`  | `10.0.1`  | Aturan dasar ESLint                |
| `typescript-eslint`                    | `^8.79.0`  | `8.79.0`  | Aturan berbasis tipe               |
| `eslint-plugin-astro`                  | `^3.2.3`   | `3.2.3`   | Lint file `.astro`                 |
| `eslint-config-prettier`               | `^10.2.0`  | `10.2.0`  | Mematikan aturan yang bentrok      |
| `globals`                              | `^17.15.1` | `17.15.1` | Daftar global Node.js              |
| `prettier`                             | `^3.10.3`  | `3.10.3`  | Formatter                          |
| `prettier-plugin-astro`                | `^1.1.2`   | `1.1.2`   | Format file `.astro`               |
| `lefthook`                             | `^2.3.3`   | `2.3.3`   | Git hooks                          |

Package manager dan test runner: Bun `1.4.5` (field `packageManager`).

### Mengapa TypeScript tetap di 6

TypeScript 7 belum didukung oleh dua alat yang dipakai di sini: `typescript-eslint` mensyaratkan `typescript >=4.8.4 <6.1.0`, dan `@astrojs/check` mensyaratkan `^5.0.0 || ^6.0.0`. Karena itu versinya dipatok `~6.0.3` (hanya patch). Naikkan setelah keduanya menyatakan dukungan.

## Prasyarat

- [Bun](https://bun.sh) 1.4.5.
- Node.js `>=22.23.4` (field `engines`, sama dengan syarat Astro). Bun memasang dependensi dan menjalankan test, tetapi CLI seperti `astro`, `eslint`, dan `prettier` tetap berjalan di atas Node.js.
- Git.

## Quick start

```sh
git clone https://github.com/ghalmasshandityaaa/ghalmas.dev.git
cd ghalmas.dev
bun install --frozen-lockfile
bun run dev
```

Buka alamat lokal yang dicetak Astro. Untuk melihat hasil build produksi:

```sh
bun run build
bun run preview
```

## Script

| Perintah               | Isi                                                 | Keterangan                                      |
| ---------------------- | --------------------------------------------------- | ----------------------------------------------- |
| `bun run dev`          | `astro dev`                                         | Server development                              |
| `bun run build`        | `astro build`                                       | Build statis ke `dist/`                         |
| `bun run preview`      | `astro preview`                                     | Menyajikan `dist/` secara lokal                 |
| `bun run check`        | `astro check`                                       | Type check `.astro` dan `.ts`                   |
| `bun run lint`         | `eslint .`                                          | Lint seluruh proyek                             |
| `bun run lint:fix`     | `eslint . --fix`                                    | Lint dan perbaiki otomatis                      |
| `bun run format`       | `prettier --write .`                                | Format seluruh proyek                           |
| `bun run format:check` | `prettier --check .`                                | Periksa format tanpa mengubah file              |
| `bun run test`         | `bun test`                                          | Unit test                                       |
| `bun run validate`     | `format:check`, `lint`, `check`, `test` secara urut | Pemeriksaan lengkap, **tanpa** build            |
| `bun run prepare`      | `lefthook install \|\| true`                        | Memasang Git hooks; otomatis saat `bun install` |

## Environment

Hanya satu variabel:

| Variabel   | Default               | Fungsi                                               |
| ---------- | --------------------- | ---------------------------------------------------- |
| `SITE_URL` | `https://ghalmas.dev` | Origin untuk canonical URL dan `og:url`, saat build. |

```sh
SITE_URL=https://example.com bun run build
```

Nilai kosong juga jatuh ke default. Default-nya ada di `config/default-site-url.ts`. Set variabel ini di shell saat menjalankan perintah.

## Arsitektur

Kode dipecah per _feature_. Setiap feature memiliki komponen, script klien, logika, data, dan style-nya sendiri. Yang dipakai bersama ada di `src/shared`. `src/pages` hanya merangkai layout dan feature.

### Dependensi antar-feature

Panah berarti "mengimpor dari". `src/shared` tidak digambar agar diagram tetap terbaca.

```mermaid
graph TD
  hero --> overture
  hero --> career
  journey --> career
  journey --> scope
  scope --> career
  navigation --> career
  contact --> career
  contact --> navigation
  cv --> career
  cv --> contact
  layout
```

`career` adalah sumber data dan tidak bergantung pada feature lain. `overture` tidak mengimpor feature lain, tetapi script-nya mengharapkan DOM `[data-hero]` dan `[data-overture]` yang disediakan `hero`.

### Komposisi halaman

```mermaid
graph TD
  index["pages/index.astro"] --> Layout["layouts/Layout.astro"]
  cvpage["pages/cv.astro"] --> Layout
  Layout --> SeoHead
  Layout --> SkipLink
  Layout --> SiteHeader
  SiteHeader --> WorkMenu
  index --> Hero
  index --> Journey
  index --> ContactFooter
  Hero --> HeroIntro
  Hero --> Overture
  Hero --> ScrollHint
  Hero --> LocalPlace
  Journey --> PhillipChapter
  Journey --> AizenChapter
  Journey --> NriChapter
  Journey --> DinotisChapter
  Journey --> GreatDayChapter
  NriChapter --> Scope
  ContactFooter --> ProfileList
  ContactFooter --> FooterEnds
  cvpage --> CvDocument
  CvDocument --> CvHeader
  CvDocument --> CvExperience
  CvDocument --> CvEducation
  CvHeader --> PrintButton
```

## Struktur direktori

```text
.
├── config/                  # Nilai untuk astro.config.ts
│   ├── default-site-url.ts  # Fallback SITE_URL
│   └── denied-files.ts      # File yang tidak boleh disajikan dev server
├── public/                  # Disalin apa adanya ke dist/ (favicon.svg, favicon.ico, apple-touch-icon.png)
├── src/
│   ├── features/
│   │   ├── career/          # Sumber data pekerjaan, tautan profil, getJob()
│   │   ├── contact/         # Footer kontak
│   │   ├── cv/              # Halaman CV, data pendidikan, tombol cetak
│   │   ├── hero/            # Nama, jabatan, jam WIB, petunjuk scroll
│   │   ├── journey/         # Bab pengalaman dan plate ilustrasi
│   │   │   ├── client/      # Loop scroll, pengukuran, pengecatan SVG
│   │   │   ├── components/  # Komponen bab; chapters/ satu file per pekerjaan
│   │   │   ├── constants/
│   │   │   ├── enums/
│   │   │   ├── interfaces/
│   │   │   ├── lib/         # Geometri murni; plates/ fungsi gambar per plate
│   │   │   ├── styles/      # journey.css mengimpor sisanya
│   │   │   └── types/
│   │   ├── layout/          # <head>, SEO, Open Graph, skip link
│   │   ├── navigation/      # Header dan menu Work
│   │   ├── overture/        # Ilustrasi pembuka dan tarikan pointer
│   │   └── scope/           # Ilustrasi tiga bidang pekerjaan NRI
│   ├── layouts/             # Layout.astro
│   ├── pages/               # index.astro dan cv.astro
│   └── shared/
│       ├── dom/             # requireElement, reducedMotion, FrameLoop
│       ├── lib/             # at()
│       ├── math/            # clamp, lerp, roundTenth, smoothStep, bezierAt
│       ├── styles/          # Token, base, print, dan motion bersama
│       └── svg/             # formatPoint, nodeAt
├── tests/                   # Unit test bun:test
├── astro.config.ts
├── bun.lock
├── eslint.config.js
├── jsx.d.ts                 # Tipe JSX.Element untuk lint Astro
├── lefthook.yml
├── package.json
└── tsconfig.json
```

Tidak semua feature punya semua subfolder; folder dibuat hanya bila ada isinya.

## Konvensi kode

### Folder

Di dalam `src/features/<feature>/`:

| Folder        | Isi                                                 |
| ------------- | --------------------------------------------------- |
| `components/` | Komponen Astro                                      |
| `client/`     | Kode yang berjalan di browser                       |
| `lib/`        | Fungsi tanpa DOM, dipakai saat build dan/atau klien |
| `data/`       | Konten dan data deklaratif                          |
| `constants/`  | Konstanta                                           |
| `interfaces/` | `interface`                                         |
| `types/`      | `type` alias                                        |
| `enums/`      | `enum`                                              |
| `styles/`     | CSS                                                 |

### Nama file

- File TypeScript dan CSS: `kebab-case`; komponen Astro: `PascalCase.astro`.
- Sufiks sesuai jenis: `*.constant.ts`, `*.interface.ts`, `*.type.ts`, `*.enum.ts`.
- Nama file mengikuti isinya: `get-job.ts` mengekspor `getJob`.

### Import

- Antar-feature memakai alias `@features/*`, `@shared/*`, `@layouts/*` (lihat `tsconfig.json`).
- Di dalam satu feature memakai path relatif.

### Class

Anggota privat memakai `#field`, bukan modifier `private`.

### SRP

Satu file punya satu tanggung jawab: satu fungsi, class, konstanta, atau komponen. Geometri (`lib/`) dipisah dari DOM (`client/`), dan data dipisah dari markup. Batas berikut ditegakkan ESLint; baris kosong dan komentar tidak dihitung.

| Aturan                   | Batas                           |
| ------------------------ | ------------------------------- |
| `max-lines`              | 80 per file; 100 untuk `.astro` |
| `max-lines-per-function` | 40 (dimatikan untuk `tests/`)   |
| `complexity`             | 8                               |
| `max-params`             | 4                               |
| `max-classes-per-file`   | 1                               |

Selain itu aktif preset `strictTypeChecked` dan `stylisticTypeChecked`, `consistent-type-imports`, `explicit-module-boundary-types`, dan `no-non-null-assertion`. Di `src/**/*.ts`, global `Bun`, `process`, dan `Buffer` dilarang karena tidak ada di browser. `tsconfig.json` memakai `astro/tsconfigs/strictest` (termasuk `noUncheckedIndexedAccess` dan `exactOptionalPropertyTypes`), ditambah `noUncheckedSideEffectImports`, tipe `astro/client` dan `bun`, serta alias path. CSS tidak di-lint.

## Cara kerja ilustrasi scroll

Semua ilustrasi adalah SVG yang path-nya dihitung oleh fungsi TypeScript murni. Fungsi yang sama dipakai dua kali: saat build (frame awal ikut tertulis di HTML) dan di browser (atribut `d` diperbarui saat scroll).

### Overture

- Ada dua komposisi: lebar (1440×530, 29 kawat) dan tinggi (390×490, 22 kawat). Keduanya dirender; container query di `overture-stage.css` memilih yang tinggi bila rasio panggung maksimal 3:2.
- Progres adalah `scrollY` dibagi 92% tinggi hero, dibatasi 0–1. Geometri mengikuti scroll secara langsung, sehingga scroll balik menampilkan frame yang sama.
- Mouse atau pointer presisi yang melayang di atas hero menarik kawat terdekat. Hanya tarikan ini yang di-easing. Sentuhan, drag, dan hover di atas tautan tidak menarik.
- Repaint digabung maksimal satu kali per frame (`FrameLoop` di `shared/dom/`, dipakai juga oleh journey dan Scope) dan berhenti setelah hero terlewati.

### Plate journey

- Setiap gambar di bab kerja disebut _plate_. Lebar `viewBox`-nya selalu 1000; tingginya terdaftar di `plates.constant.ts`.
- Fungsi gambar menerima `progress` dan `mix`, lalu mengembalikan empat path: `ink`, `dots`, `thread`, `bead`.
- `progress` bernilai 0 saat plate masuk dari bawah viewport dan 1 saat keluar di atas. Hanya plate yang terlihat dan berubah yang dicat ulang. Posisi diukur ulang hanya ketika layout berubah.
- Titik merah (_rider_) berjalan di sepanjang benang pada garis tengah viewport dan berpindah ke plate berikutnya tepat di sambungan.
- Plate `market` digambar dua kali (.NET dan Rust). CSS `:has()` menampilkan yang dipilih; dengan JavaScript, perpindahannya dianimasikan selama 900 ms di sepanjang garis harga. Keterangan "Minute 4 …" di bawah grafik ada di `PhillipChapter.astro`.
- Pada layar sempit (≤ 55rem), `market` diganti `market-narrow` dan `finish` diganti `coda`.

### Scope

- Satu SVG dengan tiga gambar: kurung kurawal dengan panah request dan response (Backend APIs), awan berlapis dengan node di bawahnya (Cloud infrastructure), dan loop tak hingga (DevOps & CI/CD). Ketiganya memakai kumpulan garis yang sama.
- Selama 1,4 tinggi layar, gambar menempel di viewport (`position: sticky`) dan berubah mengikuti posisi scroll; panjangnya diatur `--travel` di `scope-pinned.css`. Pada layar yang lebih pendek dari 34rem gambar tidak menempel dan berubah sambil lewat.
- Sebagian besar jarak scroll itu menampilkan gambar yang sudah jadi. Rentang perubahannya diatur di `morph-windows.constant.ts`.
- Kurung kurawal ke awan (`close-braces.ts`): panah menyusut ke node-nya, kedua kurung bertemu, lalu membuka menjadi awan. Awan ke loop (`tie-cloud.ts`): garis tetes naik ke dasar awan, awan menyempit ke satu titik di tengah, lalu titik itu membuka menjadi persilangan loop.
- Memilih radio menjalankan perubahan yang sama dalam 900 ms per langkah (`MORPH_DURATION`). Setelah itu pilihan pengunjung bertahan sampai halaman dimuat ulang dan tidak lagi mengikuti scroll.
- Contoh tiap bidang diambil dari tiga `notes` pertama pekerjaan NRI; catatan sisanya tampil di _Engineering notes_.
- Pada layar sempit hanya contoh bidang terpilih yang terlihat (diatur CSS), kecuali dengan _reduced motion_ atau tanpa JavaScript.

### Kontrak benang merah

Benang tampak menyambung karena setiap bagian mematuhi titik masuk dan keluarnya. Jangan ubah salah satu ujung tanpa menyesuaikan pasangannya.

1. **Overture** keluar lurus ke bawah pada 66% lebar (`EXIT_RATIO`), baik ditarik pointer maupun tidak.
2. **`turn`** masuk pada x = 660 dari 1000, tepat di bawah titik keluar overture.
3. **Setiap plate** mulai di `y = 0` dan berakhir di `y = height`.
4. **Plate yang bersebelahan** bertemu di x yang sama, setelah memperhitungkan posisi CSS (`left`, `width`) dan pencerminan (`scaleX(-1)`). Ujung benang tidak boleh bergeser mengikuti progres.
5. **Scope** masuk di (60, 0) dan keluar di (500, tinggi gambar). Lebar `viewBox`-nya 1000 dan tingginya mengikuti ukuran layar. `ThreadRun.astro` meneruskan benang di atas gambar dan melewati radio sampai bawah.
6. **`finish` / `coda`** berakhir di x = 500 (tengah halaman), lalu `.thread-end` di footer meneruskannya sampai titik penutup.

Aturan `--reach` di CSS hanya melebarkan lengkungan plate `lead`; titik sambungnya tetap. `tests/journey.test.ts` memeriksa aturan 3 dan 4. Bila posisi plate di CSS berubah, perbarui juga tabel `runs` di test tersebut.

### Reduced motion

Dengan `prefers-reduced-motion: reduce`:

- Overture diam pada keadaan awal dan tidak bisa ditarik.
- Plate journey digambar pada progres 0,5 dan titik _rider_ disembunyikan.
- Scope tidak menempel dan tidak mengikuti scroll. Pergantian gambarnya terjadi seketika lewat radio, dan ketiga contoh tetap terlihat.
- Pergantian .NET/Rust terjadi seketika.
- Animasi CSS (nama di hero, judul bab, footer, dan transisi kontrol) tidak aktif.

Animasi CSS berbasis scroll juga hanya berjalan di browser yang mendukung `animation-timeline`; di browser lain elemennya tampil statis.

### Tanpa JavaScript

- Semua teks dan SVG sudah ada di HTML.
- Menu _Work_ dan _Engineering notes_ memakai `<details>`, sehingga tetap bisa dibuka.
- Pilihan .NET/Rust tetap bekerja lewat CSS.
- Scope menampilkan gambar kurung kurawal dengan ketiga contohnya; radionya disembunyikan.
- Jam WIB dan tombol cetak disembunyikan. CV tetap bisa dicetak lewat menu browser.

## Mengubah konten

Setelah mengubah konten, jalankan `bun run validate` lalu cek tampilannya di browser, termasuk layar sempit dan pratinjau cetak.

### Mengubah pekerjaan

Edit file di `src/features/career/data/`, misalnya `phillip-job.ts`. Data yang sama dipakai oleh CV, journey, dan menu _Work_.

Beberapa teks ditulis terpisah dan harus diselaraskan manual:

- Angka di `MarketChoice.astro` (25 juta update, 15 menit, 4 menit), keterangan grafik di `PhillipChapter.astro`, dan deskripsi plate `market` di `plate-descriptions.constant.ts`.
- Ringkasan profil dan jabatan di `CvHeader.astro`.
- Jabatan di `HeroIntro.astro`, serta `title` dan `description` di `src/pages/`.

### Menambah pekerjaan

1. Tambah nilai di `career/enums/job-id.enum.ts`. Nilai ini juga menjadi anchor, misalnya `/#phillip`.
2. Buat `career/data/<id>-job.ts` sesuai interface `Job` (`notes` boleh array kosong).
3. Daftarkan di `career/data/jobs.ts`, urut dari yang terbaru.
4. Perbarui urutan yang diharapkan di `tests/career.test.ts`.

Pekerjaan baru otomatis muncul di CV. Menu _Work_ hanya menampilkan lima teratas (`WORK_MENU_JOB_COUNT`), jadi pastikan yang tampil masih punya bab di journey. Untuk menampilkannya di journey, lihat [menambah bab](#menambah-bab-journey).

### Mengubah catatan (notes)

Tambah atau ubah `{ title, body }` pada array `notes`. Khusus NRI, urutan tiga catatan pertama mengikuti Backend, Cloud, lalu DevOps untuk Scope. _Engineering notes_ dimulai setelah sebanyak `scopeLayers.length` catatan.

### Mengubah tautan

- URL LinkedIn dan GitHub: `career/constants/`.
- Daftar tautan di footer dan CV: `contact/data/profile-links.ts`.
- Lokasi CV: `navigation/constants/cv-path.constant.ts`.

### Mengubah pendidikan

Edit `cv/data/education.ts`, urut dari yang terbaru. Field `teaching` opsional.

## Menambah plate atau feature

### Menambah plate

1. Tambah nama di `journey/enums/plate-name.enum.ts`.
2. Buat fungsi gambar di `journey/lib/plates/` yang mengembalikan `Drawing`. String `thread` harus diawali titik masuk dan diakhiri titik keluar.
3. Daftarkan `height` dan `draw` di `journey/constants/plates.constant.ts`.
4. Bila gambarnya bermakna, tambah deskripsi di `plate-descriptions.constant.ts`. Tanpa deskripsi, plate dianggap dekoratif.
5. Pasang `<Engraving name={PlateName.X} />` di komponen bab dan atur posisinya di CSS bab.
6. Tambahkan ke urutan `runs` di `tests/journey.test.ts` dan jalankan `bun run test`.

### Menambah bab journey

1. Buat `journey/components/chapters/<Nama>Chapter.astro` memakai `ChapterSection`, `ChapterHeader`, `ChapterStory`, dan `Engraving`.
2. Sisipkan di `Journey.astro` sesuai urutan waktu.
3. Buat `journey/styles/chapters/<id>.css` dan impor di `journey.css` sebelum `compact.css`.
4. Tambah aturan layar sempit di `compact.css` dan pose judul (`--approach`) di `journey/styles/heading-settle.css`.
5. Sambungkan benang dengan bab sebelum dan sesudahnya. `finish` dan `coda` berada di bab terakhir (`GreatDayChapter.astro`).
6. Bila bab baru menjadi yang pertama, ubah target `ScrollHint.astro`.

### Menambah feature

1. Buat `src/features/<nama>/` dengan subfolder yang diperlukan saja.
2. Taruh markup di `components/`, logika murni di `lib/`, kode browser di `client/`, dan muat script-nya lewat `<script>` di komponennya.
3. Rangkai komponen di `src/pages/` atau di feature induknya. Hindari dependensi melingkar.
4. Pindahkan ke `src/shared/` hanya bila sudah dipakai lebih dari satu feature.

## Testing

```sh
bun run test
```

Test memakai `bun:test` dan menguji logika tanpa DOM.

| File                              | Cakupan                                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------------------- |
| `tests/career.test.ts`            | Kelengkapan dan urutan pekerjaan; data dan sumber di `src/` tanpa kontak privat atau link PDF |
| `tests/journey.test.ts`           | Ujung benang tiap plate dan sambungan antar-plate                                             |
| `tests/market-chart.test.ts`      | Pada menit keempat hanya Rust yang sudah mencapai harga terakhir                              |
| `tests/market-transition.test.ts` | Transisi .NET/Rust, termasuk radio yang dipulihkan riwayat browser tanpa event `change`       |
| `tests/overture.test.ts`          | Titik keluar benang, simpul, tarikan pointer, hasil yang konsisten saat scroll balik          |
| `tests/scope-morph.test.ts`       | Garis Scope tidak kusut dan titik-titiknya tidak melompat selama perubahan gambar             |
| `tests/scope.test.ts`             | Titik masuk dan keluar benang, perjalanan titik merah, dan jeda scroll pada tiap gambar       |
| `tests/shared.test.ts`            | `at`, `clamp`, `lerp`, `formatPoint`                                                          |

Tidak ada test browser atau visual. Perubahan layout dan animasi harus diperiksa langsung di browser.

## Kualitas kode dan Git hooks

Hooks dikelola Lefthook (`lefthook.yml`) dan terpasang saat `bun install`. Repositori ini sengaja tidak memakai CI/CD, jadi pemeriksaan hanya terjadi di mesin lokal.

### pre-commit (paralel)

| Job                | Yang dilakukan                                                                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `private-files`    | Menggagalkan commit bila ada `*.pdf` (huruf besar/kecil), `*:Zone.Identifier`, atau `.env*` yang di-stage, dan menampilkan daftarnya. Penghapusan file diizinkan.    |
| `format-then-lint` | Berurutan: `format` menjalankan Prettier pada file staged lalu men-stage ulang hasilnya; `lint` menjalankan ESLint pada file `.js`, `.ts`, dan `.astro` yang staged. |
| `check`            | `bun run check` untuk seluruh proyek                                                                                                                                 |
| `test`             | `bun test`                                                                                                                                                           |

### pre-push (berurutan, berhenti pada kegagalan pertama)

| Job          | Yang dilakukan                                                                 |
| ------------ | ------------------------------------------------------------------------------ |
| `clean-tree` | Menolak push bila ada perubahan yang belum di-commit, termasuk file untracked. |
| `validate`   | `bun run validate`                                                             |
| `build`      | `bun run build`                                                                |

Hook membaca working tree, bukan isi commit. Karena itu working tree harus bersih saat push.

### Melewati hook saat darurat

```sh
git commit --no-verify
git push --no-verify
LEFTHOOK=0 git commit
```

Melewati hook juga melewati pemeriksaan file privat, dan tidak ada CI sebagai jaring pengaman. Periksa `git diff --cached --name-only` terlebih dahulu, lalu jalankan `bun run validate` dan `bun run build` sesudahnya.

## Aksesibilitas dan performa

Prinsip yang diterapkan. Proyek ini tidak mencantumkan skor Lighthouse atau benchmark.

**Aksesibilitas**

- HTML semantik, skip link, dan section berlabel.
- Kontrol memakai elemen native (`radio`, `details`, `button`), sehingga bisa dipakai dengan keyboard.
- Fokus keyboard terlihat; <kbd>Esc</kbd> menutup menu _Work_ dan mengembalikan fokus.
- Plate yang bermakna punya `role="img"` dan `aria-label`; yang dekoratif disembunyikan dari pembaca layar.
- Mendukung _reduced motion_ dan _forced colors_.

**Performa**

- Output statis tanpa runtime framework UI.
- Font di-host sendiri dan di-preload.
- Frame pertama ilustrasi dirender saat build.
- Repaint dibatasi satu per frame lewat `requestAnimationFrame`, listener scroll bersifat pasif, pengukuran layout di-cache, dan gambar di luar layar tidak dihitung ulang.

## Mencetak CV

1. Buka `/cv/`.
2. Klik **Print or save as PDF** (atau <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>P</kbd>).
3. Pilih printer atau _Save as PDF_.

`cv-print.css` mengatur margin 14 mm × 16 mm, menyembunyikan navigasi dan tombol, menampilkan URL di samping tautan, dan menjaga satu entri tidak terpotong. Halaman baru dipaksa sebelum entri Dinotis (`main #dinotis`); periksa pratinjau cetak setelah menambah atau memanjangkan konten, dan sesuaikan aturan itu bila perlu.

## Privasi

Repositori ini publik.

- Jangan menaruh email pribadi, nomor telepon, atau alamat rumah di kode, konten, test, maupun pesan commit. Kontak publik hanya LinkedIn dan GitHub.
- Jangan commit résumé PDF atau dokumen pribadi. **Jangan pernah** menaruhnya di `public/`, karena isinya disalin ke `dist/`.
- Pengaman yang ada: `.gitignore` mengabaikan PDF di root, `.env*`, dan `*:Zone.Identifier`; hook `private-files` menolak file tersebut di folder mana pun; dev server menolak menyajikannya (`config/denied-files.ts`).
- Test privasi memindai `src/**/*.{ts,astro}` untuk email, `mailto:`, `tel:`, nomor telepon berawalan `+62` atau `08`, dan `.pdf`. Data pekerjaan, pendidikan, dan tautan profil juga diperiksa untuk deretan angka mirip nomor telepon. Format lain, alamat rumah, `public/`, dan dokumentasi harus ditinjau manual.
- File yang terlanjur di-push tetap ada di riwayat Git walaupun sudah dihapus. Riwayatnya harus ditulis ulang, dan datanya dianggap sudah bocor.

## Deployment

Deployment dilakukan manual; tidak ada CI/CD.

```sh
bun install --frozen-lockfile
bun run validate
SITE_URL=https://domain-kamu.example bun run build
bun run preview
```

Lalu unggah **isi folder `dist/` saja** ke static host apa pun (web server biasa, object storage, atau layanan static hosting).

Untuk Cloudflare Workers, `wrangler.jsonc` menyajikan `dist/` sebagai static assets. Atur build di dashboard Cloudflare:

- Root directory: `/`
- Build command: `bun run build`
- Deploy command: `bunx wrangler deploy`
- Environment variable: `NODE_VERSION=22.23.4`, `BUN_VERSION=1.4.5`, dan `SITE_URL=https://domain-kamu.example`

Deploy manual dari mesin lokal: `bun run build` lalu `bun run deploy` (setelah `bunx wrangler login`).

- Sajikan di root domain. Tautan internal memakai path absolut (`/`, `/cv/`, `/favicon.svg`) dan konfigurasi tidak menetapkan `base`.
- Host harus menyajikan `index.html` untuk direktori, agar `/cv/` terbuka.
- File di `dist/_astro/` memiliki nama ber-hash sehingga aman di-cache lama. File HTML sebaiknya selalu divalidasi ulang.
- `SITE_URL` berlaku saat build. Bila domain berubah, build ulang.

## Troubleshooting

| Gejala                                        | Penyebab dan solusi                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Astro menolak berjalan karena versi Node.js   | Pakai Node.js `>=22.23.4`.                                                                 |
| `check` atau `lint` rusak setelah update      | TypeScript mungkin naik melewati 6.0. Kembalikan ke `~6.0.3`.                              |
| Hook tidak berjalan                           | `prepare` mengabaikan kegagalan. Jalankan `bunx lefthook install`.                         |
| Commit ditolak `private-files`                | Keluarkan file dari staging: `git restore --staged <path>`.                                |
| Push ditolak `clean-tree`                     | Commit atau `git stash -u` semua perubahan, lalu push ulang.                               |
| `format:check` gagal                          | Jalankan `bun run format`.                                                                 |
| Error `Missing job: …`                        | `JobId` belum punya data di `jobs.ts`.                                                     |
| Error `Missing element: …` di console         | Selector di `client/` tidak cocok lagi dengan markup komponennya.                          |
| Ilustrasi tidak bergerak                      | Periksa apakah _reduced motion_ aktif di OS atau browser, dan apakah ada error di console. |
| Benang putus di antara dua gambar             | Lihat [kontrak benang merah](#kontrak-benang-merah), lalu jalankan `bun run test`.         |
| Canonical URL salah                           | Build ulang dengan `SITE_URL` yang benar.                                                  |
| PDF tidak bisa dibuka lewat dev server        | Disengaja; lihat [Privasi](#privasi).                                                      |
| Halaman tanpa style setelah deploy di subpath | Situs harus disajikan di root domain.                                                      |

## Lisensi

Belum ada file `LICENSE`. Karena itu seluruh hak dilindungi (_all rights reserved_): kode dan konten tidak boleh digunakan ulang atau didistribusikan tanpa izin pemilik, kecuali pemilik menambahkan lisensi. Dependensi pihak ketiga tetap mengikuti lisensinya masing-masing.
