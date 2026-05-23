# Portofolio Website (1 halaman + tab section)

Template ini meniru **konsep konten** dari contoh: ada bagian *Web Blog Utama* dan *Tugas Kelompok*, dengan section seperti profil penulis, tentang mata kuliah, pembahasan materi, relevansi tugas, dll. Desainnya dibuat baru (bebas) dengan gaya modern.

## Cara menjalankan (preview)
Karena website memuat `content.json` lewat `fetch()`, kamu perlu menjalankannya lewat server lokal.

Pilih salah satu:

### Opsi A — Python (paling gampang)
```bash
cd portfolio-website
python3 -m http.server 8000
```
Lalu buka: `http://localhost:8000`

### Opsi B — Node (http-server)
```bash
npx http-server . -p 8000
```

## Cara edit konten
Ada 2 cara:

### 1) Lewat Halaman Admin (disarankan)
Buka:
- `admin.html`

Di sana kamu bisa edit JSON, lalu klik **Simpan**. Website (`index.html`) akan otomatis pakai konten yang tersimpan di browser.

Fitur:
- **Simpan**: menyimpan ke browser (localStorage)
- **Export** / **Import**: pindahin konten antar device/browser
- **Reset ke Default**

### 2) Edit file default
Kalau mau mengubah template defaultnya, edit:
- `content.json`

Yang paling sering kamu ubah:
- `site.authorName`, `site.authorId`
- `sections.utama.blocks[...]` (isi *Web Blog Utama*)
- `sections.kelompok.blocks[...]` (isi *Tugas Kelompok*)
- `sections.kontak.items[...]` (email/IG/LinkedIn)

Selesai edit → refresh browser.

## Catatan
Kalau konten sudah pernah disimpan dari admin, `index.html` akan memakai versi itu dulu. Untuk kembali ke template file, klik **Reset ke Default** di admin.
