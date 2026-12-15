# Ruangan Operator 3D — Studio GLB

Aplikasi web 3D interaktif berbasis **Three.js**, **React**, dan **TypeScript** yang memodelkan ruangan operator/admin secara presisi sesuai mockup referensi dengan **skala nyata 1:1 (1 unit = 1 meter)**, pencahayaan studio PBR realistis, serta fitur **ekspor langsung ke format biner `.glb` (glTF 2.0)**.

![Tampilan Isometrik Ruangan Operator 3D](docs/screenshots/01-tampilan-isometrik.png)

---

## Galeri Tangkapan Layar

### 1. Area Workstation & Kursi Ergonomis
Dua set meja kerja sit-stand, PC mid-tower, monitor 27 inci ber-dashboard analitik, keyboard full-size, mouse nirkabel, panel akustik felt, dan kursi mesh ergonomis bergaya Aeron.

![Area Meja Kerja dan Workstation](docs/screenshots/02-area-meja-kerja.png)

### 2. Area Jaringan, Pintu, dan AC Split
Meja peralatan dua tingkat berisi UPS/mini-server vertikal dengan indikator LED status, router Wi-Fi enterprise 3 antena dengan kabel patch Cat6 kuning, unit AC split ber-louver, sakelar lampu dinding, dan pintu interior dengan gagang brushed steel.

![Area Jaringan dan AC Split](docs/screenshots/03-area-jaringan-ac.png)

### 3. Pencahayaan Malam Shift & Panduan Dimensi Skala 1:1
Mode pencahayaan shift malam yang menonjolkan lampu batten LED dinding dan layar monitor, dilengkapi panduan garis dimensi arsitektural 3D dalam satuan meter.

![Mode Malam Shift dan Dimensi Skala 1:1](docs/screenshots/04-pencahayaan-malam-skala.png)

---

## Fitur & Fungsi Utama

| Fitur | Deskripsi Fungsi |
| :--- | :--- |
| **Model 3D Skala Nyata 1:1** | Seluruh elemen ruangan dibangun dengan satuan metrik presisi (`1 unit = 1,00 meter`): interior `4,60 × 2,80 × 2,80 m`, eksterior cutaway `4,96 × 3,16 × 2,96 m`, ubin keramik `60 × 60 cm`, meja kerja `1,40 × 0,70 × 0,74 m`, dan bukaan pintu `0,90 m`. |
| **Ekspor Biner `.GLB` (1 Klik)** | Tombol **Unduh .GLB** mengekspor seluruh 321 mesh fisik ruangan beserta tekstur prosedural tertanam ke file `ruangan-operator-3d.glb` menggunakan `GLTFExporter`, lengkap dengan verifikasi magic header glTF 2.0 (`0x46546C67`), ukuran file, jumlah mesh, dan dimensi bounding box. Helper bayangan viewport dan garis dimensi otomatis dikecualikan agar file `.glb` bersih untuk Blender, Unity, maupun Unreal Engine. |
| **Preset Sudut Kamera Interaktif** | 4 sudut kamera terkalibrasi dengan transisi damping halus (`Isometrik`, `Meja Kerja`, `Jaringan & AC`, `Denah Atas`) ditambah kontrol bebas **OrbitControls** (putar, geser, zoom). |
| **Preset Pencahayaan Realistis** | 2 mode pencahayaan PBR berbasis `RoomEnvironment` PMREM + 3-point studio rig + 2 lampu LED batten: **Siang Studio** (sesuai referensi terang) dan **Malam Shift** (suasana kerja malam dengan pancaran lampu dinding dan monitor). |
| **Panduan Dimensi 3D (`Skala 1:1`)** | Menampilkan dan menyembunyikan garis ukur metrik 3D langsung di dalam viewport (`4.60 m`, `2.80 m`, `2.80 m`, `1.40 m`, `0.90 m`). |
| **Perbandingan Mockup (`Lihat Referensi`)** | Membuka kartu pratinjau gambar mockup asli untuk membandingkan detail ruangan 3D secara langsung (tekan `Esc` untuk menutup). |
| **Dock Kontrol Terpadu & Zen Mode** | Seluruh kontrol dipusatkan pada dock bawah yang dapat disembunyikan/ditampilkan lewat tombol **Sembunyikan** atau tombol keyboard `H` agar viewport 3D 100% bebas halangan. |

---

## Inventaris Objek & Spesifikasi Dimensi (Meter)

- **Arsitektur Cutaway**: Dinding belakang-kiri dan belakang-kanan penuh (`2,80 m`), dinding cutaway depan-kiri dan depan-kanan (`0,68 m`), ketebalan dinding `0,18 m`, plinth eksterior `0,16 m`, baseboard interior `0,085 m`, lantai keramik porselen `0,60 × 0,60 m`, bukaan pintu depan `0,90 m` berbingkai kusen putih, dan pintu belakang tertutup (`0,86 × 2,08 m`) lengkap dengan gagang stainless steel dan sakelar lampu.
- **2× Workstation Operator**: Meja sit-stand (`1,40 × 0,70 × 0,74 m`) dengan 2 cable grommet, kaki teleskopik baja, keypad pengatur tinggi, PC mid-tower (`0,185 × 0,42 × 0,42 m`) dengan ventilasi depan dan LED daya, monitor widescreen 27" ber-stand Y dan dashboard analitik prosedural berbeda untuk layar kiri & kanan, keyboard full-size, serta mouse ergonomis.
- **2× Kursi Ergonomis Mesh**: Rangka kaki bintang-5 aluminium poles, 5 roda kastor ganda, silinder gas pneumatik, mekanisme tilt, dudukan & sandaran mesh bernapas, rangka Y-spine grafit dengan penopang lumbar, serta sandaran tangan T-arm.
- **Dinding & Akustik**: 3 set panel akustik PET felt ber-bevel (total 18 panel), 2 lampu linear LED batten di atas meja kerja, papan tulis dinding berbingkai aluminium (`0,88 × 0,58 m`) lengkap dengan tatakan, penghapus magnetik, dan 2 spidol.
- **Sudut Jaringan & Pendingin**: Unit AC split inverter (`0,90 × 0,28 × 0,20 m`) dengan kisi intake atas, meja utilitas 2 tingkat (`1,12 × 0,62 × 0,74 m`), UPS/mini-server tower dengan kolom LED hijau/amber, router Wi-Fi enterprise 3 antena dengan baris LED status, dan kabel Ethernet Cat6 kuning penghubung.

---

## Arsitektur Kode & Fungsi Modul

| File | Peran & Fungsi Utama |
| :--- | :--- |
| `src/scene/roomSpec.ts` | Sumber tunggal spesifikasi metrik ruangan (`ROOM_DIMS`, `WORKSTATIONS`, `NETWORK_TABLE`, `CAMERA_PRESETS`, `LIGHTING_PRESETS`) serta fungsi validasi footprint (`getFurnitureFootprints`, `footprintsOverlap`, `isWithinRoomInterior`, `formatBytes`). |
| `src/scene/roomSpec.test.ts` | Unit test (`node:test`) untuk memverifikasi standar ergonomi, skala metrik ruangan, batas interior, dan jaminan tidak ada furnitur yang saling bertabrakan. |
| `src/scene/textures.ts` | Generator tekstur 100% prosedural (`createProceduralTextures`) untuk ubin keramik + bump map, kain felt akustik, dua dashboard analitik monitor resolusi tinggi, keycap keyboard, pola mesh kursi, dan contact shadow. |
| `src/scene/materials.ts` | Pustaka material PBR terkalibrasi (`createRoomMaterials`) dengan kontras roughness/metalness antar permukaan dan fungsi pembersihan memori (`dispose`). |
| `src/scene/buildArchitecture.ts` | Pembangun struktur ruangan cutaway (`buildArchitecture`), pintu, sakelar, panel akustik ber-bevel, lampu batten LED, papan tulis, dan AC split. |
| `src/scene/buildWorkstation.ts` | Pembangun meja sit-stand, PC tower, monitor Y-stand, keyboard/mouse, dan kursi mesh ergonomis komposit (`buildWorkstation`, `buildErgonomicChair`). |
| `src/scene/buildNetworkCorner.ts` | Pembangun meja jaringan 2 tingkat, UPS/mini-server, router 3 antena, dan kurva kabel Ethernet kuning (`buildNetworkCorner`). |
| `src/scene/buildDimensions.ts` | Pembangun garis ukur dan label dimensi 3D metrik (`buildDimensionGuides`). |
| `src/scene/glbExporter.ts` | Ekspor biner glTF 2.0 (`exportRoomToGlb`) dan inspeksi metrik geometri (`inspectSceneMetrics`). |
| `src/components/RoomViewport.tsx` | Komponen viewport WebGL terisolasi dengan deteksi software-WebGL, rendering on-demand, refleksi `RoomEnvironment`, transisi kamera teredam, dan pemulihan konteks WebGL. |
| `src/components/ControlDock.tsx` | Antarmuka dock kontrol bawah responsif yang dapat dilipat untuk memilih kamera, pencahayaan, dimensi, referensi, dan ekspor `.GLB`. |
| `src/App.tsx` | Pengatur state utama, pintasan keyboard (`H`, `Esc`), header metrik, serta panel perbandingan gambar referensi. |

---

## Menjalankan Secara Lokal

### Prasyarat
- Node.js 20+ dan npm

### Instalasi & Pengembangan
```bash
npm install
npm run dev
```
Aplikasi berjalan di `http://localhost:3000`.

### Build Produksi & Pemeriksaan Tipe
```bash
npm run lint
npm run build
```

### Menjalankan Unit Test Skala & Tata Letak
```bash
npx tsx --test src/scene/roomSpec.test.ts
```