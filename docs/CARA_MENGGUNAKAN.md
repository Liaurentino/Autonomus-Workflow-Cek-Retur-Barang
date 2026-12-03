# Panduan Cara Menggunakan Workflow n8n — Autonomous Retur, Klaim & Fraud Triage

Panduan ini menjelaskan langkah setup dari awal sampai siap demo di n8n lokal (`http://localhost:5678`).

---

## Prasyarat
1. **n8n** sudah berjalan secara lokal (`http://localhost:5678`).
2. Akun **Google** untuk Google Sheets dan Gmail (OAuth2 terhubung di n8n).
3. **API Key Google AI Studio (Gemini)** — dapat dibuat gratis di [Google AI Studio](https://aistudio.google.com/apikey).

---

## Langkah 1: Siapkan 3 Google Sheets dari Template CSV
Import 3 file yang ada di folder `data/` ke Google Sheets (bisa dibuat sebagai 3 file Spreadsheet terpisah atau 3 tab dalam 1 Spreadsheet):

1. **`master_orders`** ← import `data/master_orders.csv`
2. **`tracker_klaim`** ← import `data/tracker_klaim.csv`
3. **`rekap_keuangan`** ← import `data/rekap_keuangan.csv`

Opsional di tab `rekap_keuangan` (untuk ringkasan keuangan sederhana tanpa analitik rumit):
- Total Klaim Disetujui: `=COUNTIF(D2:D,"DISETUJUI")`
- Total Nominal Refund: `=SUM(E2:E)`

Catat **Spreadsheet ID** masing-masing (bagian tengah URL: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`). Kamu juga dapat mencatat konfigurasi lokalmu di file `.env` berdasarkan `.env.example` (file `.env` tidak akan ikut ter-push ke Git).

---

## Langkah 2: Siapkan Kredensial di n8n
Di menu **Credentials** n8n, pastikan 3 kredensial berikut sudah aktif:
1. **Google Sheets OAuth2 API**
2. **Gmail OAuth2**
3. **Google Gemini (PaLM) API** *(isi dengan API Key dari Google AI Studio)*

---

## Langkah 3: Import Workflow JSON ke n8n
1. Buka `http://localhost:5678` → klik **Create Workflow**.
2. Klik ikon menu **`⋮`** (pojok kanan atas) → pilih **Import from File...**.
3. Pilih file `json-autonomous/Workflow_Autonomous_Retur_UMKM.json`.
4. Lengkapi 3 konfigurasi node berikut:
   - **7 Node Google Sheets:** Pilih credential Google Sheets milikmu, lalu ganti `YOUR_*_SHEET_ID` dengan Spreadsheet ID kamu dan pastikan nama tab (*Sheet Name*) cocok.
   - **5 Node Gmail:** Pilih credential Gmail milikmu, lalu ganti `cs.toko@example.com` dan `owner.toko@example.com` dengan email uji coba kamu.
   - **1 Node `Gemini Vision AI`:** Pilih credential **Google Gemini (PaLM) API** milikmu.
5. Klik **Save**.

---

## Langkah 4: 4 Skenario Demo & Pengujian
Klik **Test workflow** di n8n (pop-up **Form Pengajuan Retur** akan terbuka otomatis), lalu coba 4 kasus berikut:

| No | Skenario | Order ID | Foto Uji Coba | Hasil yang Diharapkan |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Jalur Hijau (Risiko Rendah)** | `ORD-001` (Rp180.000) | Foto piring keramik putih pecah/retak yang jelas | Skor `< 30` & `< Rp500rb` → otomatis catat `tracker_klaim` + `rekap_keuangan` + kirim draf balasan setuju ke email CS. |
| 2 | **Jalur Kuning (HITL Owner)** | `ORD-002` (Rp650.000) | Foto gelas kaca pecah *(atau foto buram untuk `ORD-001`)* | Nominal `≥ Rp500rb` (atau AI ragu `confidence < 0.85`) → kirim email **Approval** ke Owner dengan tombol **Setujui / Tolak**, lalu otomatis catat keputusan & kabari CS. |
| 3 | **Jalur Merah (Fraud / Banding)** | `ORD-003` (Rp150.000, akun *serial returner* 3x) | Foto barang utuh mulus atau barang yang jelas bukan mangkok keramik hitam | Skor `≥ 80` → catat `tracker_klaim` + kirim alasan penolakan & paket bahan banding ke email CS. |
| 4 | **Poka-Yoke (Anti-Duplikasi)** | `ORD-004` | Foto apa saja | Langsung tertahan di node **Lolos Validasi Awal?** (0 token AI terpakai) karena `ORD-004` sudah tercatat di `tracker_klaim`. |

---

## Catatan Keamanan
- Jangan pernah menaruh API Key asli, password, atau token OAuth di dalam file JSON workflow yang di-commit ke GitHub.
- Selalu gunakan menu **Credentials** bawaan n8n dan file `.env` lokal (yang sudah masuk `.gitignore`).
