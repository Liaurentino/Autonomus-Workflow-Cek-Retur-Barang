# Autonomous Return, Claim & Fraud Triage (n8n + Vision AI)

Proyek UAS **Manajemen Proses Bisnis** — Evaluasi proses bisnis menggunakan **7 Lensa BPM** dan perancangan **Autonomous Business Process** untuk penanganan retur, klaim kerusakan/salah kirim, serta deteksi *fraud* pada toko UMKM di platform marketplace online (studi kasus: *Toko Lentera Home*, nama disamarkan).

## Latar Belakang & Masalah (AS-IS)
Pada kondisi manual, 3 peran internal (**Customer Service**, **Karyawan Gudang & Packaging**, dan **Owner**) berkoordinasi lewat chat terpisah tanpa pencatatan terpusat:
- Sekitar **20% klaim (12 klaim/bulan)** melewati batas waktu respons (SLA 48 jam) sehingga terjadi *refund* otomatis.
- Total *Cycle Time* rata-rata **±33,7 jam** (~98% waktu tunggu), dengan beban kerja manual **±43 jam/bulan**.
- Keputusan bersifat subjektif, klaim palsu (*serial returner* & foto tidak sesuai) sulit dikenali, dan tidak ada data evaluasi produk/*packaging*.

## Solusi Autonomous (TO-BE)
Alur otomatis dirancang dalam **1 workflow utama n8n** dengan pendekatan **Hybrid AI** (*Rule Engine* + *Pre-trained Gemini Vision AI*, tanpa *training* model dari nol):
1. **Poka-Yoke Validasi Awal:** Cek validitas Order ID, batas masa retur 7 hari, anti-duplikasi klaim, dan kelengkapan foto bukti (0 token AI jika gagal).
2. **Vision AI Verification (`temperature = 0`):** Membandingkan foto bukti pembeli dengan deskripsi katalog produk dan memeriksa integritas bukti. Jika ragu atau `confidence < 0.85`, wajib berstatus `TIDAK_PASTI` (*Fail-Safe* anti salah tolak).
3. **Hybrid Risk Scoring (3 Faktor Murni, 0–100):**
   - Klaim bermasalah akun dalam 30 hari (maks `30`)
   - Kesesuaian bukti dengan klaim (maks `40`)
   - Integritas bukti / segel & keaslian (maks `30`)
4. **Routing 3 Jalur (1 Batas Nominal Tunggal: `Rp500.000`):**
   - **Jalur Hijau (Risiko Rendah):** `Skor < 30` & `Nominal < Rp500.000` → Disetujui otomatis, catat tracker & keuangan, kirim draf balasan ke CS.
   - **Jalur Kuning (Human-in-the-Loop):** `Skor 30–79`, `Nominal ≥ Rp500.000`, atau `TIDAK_PASTI` → Kirim ringkasan AI + tombol **Setujui / Tolak** ke Owner via Email.
   - **Jalur Merah (Penolakan):** `Skor ≥ 80` & `confidence ≥ 0.90` → Catat tracker dan kirim alasan penolakan + paket bahan banding ke CS.

## Struktur Folder Repository

```text
Autonomus-Workflow-Cek-Retur-Barang/
├── n8n-installation/
│   ├── docker-compose.yml                      # Konfigurasi Docker Compose untuk menjalankan n8n lokal
│   └── README.md                               # Panduan instalasi & menjalankan n8n (Docker / Node.js)
├── json-autonomous/
│   └── Workflow_Autonomous_Retur_UMKM.json     # File workflow n8n siap import (sanitized)
├── data/
│   ├── master_orders.csv                       # Dummy data pesanan & katalog SKU
│   ├── tracker_klaim.csv                       # Dummy data histori klaim & status stok rusak
│   └── rekap_keuangan.csv                      # Template rekap keuangan sederhana
├── docs/
│   └── CARA_MENGGUNAKAN.md                     # Panduan lengkap setup n8n & 4 skenario demo
├── .env.example                                # Template variabel konfigurasi (tanpa rahasia)
├── .gitignore                                  # Mencegah kredensial & file lokal ter-commit
└── README.md                                   # Ringkasan proyek
```

## Cara Cepat Menjalankan
1. **Pasang & jalankan n8n lokal (via Docker):** lihat **[n8n-installation/README.md](n8n-installation/README.md)**
2. **Import workflow, setup Google Sheets & jalankan 4 skenario demo:** lihat **[docs/CARA_MENGGUNAKAN.md](docs/CARA_MENGGUNAKAN.md)**

## Tim Penyusun
- **Liaurentino** (2410512107)
- **Muhammad Nafis Dwi Noviansyah** (2410512112)
- **Yanuar Arifin Ilham** (2410512124)
- **Muhammad Syauqi Rabbani** (2410512166)

*Mata Kuliah Manajemen Proses Bisnis — Dosen Pengampu: Dr. Bambang Saras Yulistiawan, ST, M.Kom*
