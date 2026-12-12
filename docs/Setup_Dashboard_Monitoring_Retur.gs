/**
 * Script 1-Klik untuk merapikan Spreadsheet & membuat Dashboard Monitoring Retur + Chart
 * Target Spreadsheet: https://docs.google.com/spreadsheets/d/1IyW6MJ6xhN39QNZEPVFQTbnlpCa_hBXiwxTElLkb4p0/edit
 *
 * Cara pakai:
 * 1. Buka Google Sheets tersebut -> menu Extensions -> Apps Script
 * 2. Hapus isi default, paste seluruh script ini, lalu klik Save (Ctrl+S)
 * 3. Pilih fungsi `setupMonitoringRetur` di toolbar atas -> klik Run -> izinkan akses
 */

function setupMonitoringRetur() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Ganti nama spreadsheet
  ss.rename('Monitoring Retur Barang - Toko UMKM');

  // 2. Hias & rapikan 3 tab data utama (header, border, format rupiah, distribusi lebar kolom)
  styleDataSheet_(ss.getSheetByName('master_orders'), {
    headerBg: '#1e3a8a',
    currencyCols: [8], // kolom H: nominal
    minWidth: 120,
    maxWidth: 320
  });

  styleDataSheet_(ss.getSheetByName('tracker_klaim'), {
    headerBg: '#0f172a',
    currencyCols: [6], // kolom F: nominal
    minWidth: 120,
    maxWidth: 340
  });

  styleDataSheet_(ss.getSheetByName('rekap_keuangan'), {
    headerBg: '#166534',
    currencyCols: [5], // kolom E: nominal_refund
    minWidth: 130,
    maxWidth: 340
  });

  // 3. Buat / siapkan tab `analisis_retur` (target output Sub-Alur AI n8n, pola P13)
  setupAnalisisReturSheet_(ss);

  // 4. Buat / bangun ulang tab `dashboard_monitoring` (KPI + Rekap + Chart)
  setupDashboardSheet_(ss);

  // Pindahkan tab dashboard ke paling depan agar langsung terlihat
  const dash = ss.getSheetByName('dashboard_monitoring');
  ss.setActiveSheet(dash);
  ss.moveActiveSheet(1);

  SpreadsheetApp.flush();
}

function styleDataSheet_(sheet, opts) {
  if (!sheet) return;
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const lastRow = Math.max(sheet.getLastRow(), 20); // beri minimal 20 baris ber-border biar rapi

  // Freeze header
  sheet.setFrozenRows(1);

  // Header styling
  const headerRange = sheet.getRange(1, 1, 1, lastCol);
  headerRange
    .setBackground(opts.headerBg || '#1e3a8a')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Segoe UI')
    .setFontSize(10)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 34);

  // Body styling & full border
  const fullRange = sheet.getRange(1, 1, lastRow, lastCol);
  fullRange
    .setFontFamily('Segoe UI')
    .setVerticalAlignment('middle')
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
    .setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);

  if (lastRow > 1) {
    const bodyRange = sheet.getRange(2, 1, lastRow - 1, lastCol);
    bodyRange.setFontSize(10).setFontColor('#0f172a');
    sheet.setRowHeights(2, lastRow - 1, 26);

    // Alternating row banding (hapus banding lama dulu jika ada)
    sheet.getBandings().forEach(b => b.remove());
    fullRange.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false)
      .setHeaderRowColor(opts.headerBg || '#1e3a8a')
      .setFirstRowColor('#ffffff')
      .setSecondRowColor('#f8fafc');
  }

  // Format Rupiah pada kolom nominal
  (opts.currencyCols || []).forEach(colIdx => {
    if (colIdx <= lastCol && lastRow > 1) {
      sheet.getRange(2, colIdx, lastRow - 1, 1).setNumberFormat('"Rp"#,##0');
    }
  });

  // Distribusi & auto-resize lebar kolom ke kanan dengan padding lega
  for (let c = 1; c <= lastCol; c++) {
    sheet.autoResizeColumn(c);
    const curW = sheet.getColumnWidth(c);
    const targetW = Math.max(opts.minWidth || 120, Math.min(opts.maxWidth || 320, curW + 28));
    sheet.setColumnWidth(c, targetW);
  }
}

function setupAnalisisReturSheet_(ss) {
  let sheet = ss.getSheetByName('analisis_retur');
  if (!sheet) sheet = ss.insertSheet('analisis_retur');

  const headers = [
    'id',
    'diperbarui',
    'total_klaim',
    'total_hijau',
    'total_kuning',
    'total_merah',
    'total_gagal_validasi',
    'total_refund',
    'url_chart_jalur',
    'url_chart_sku',
    'ringkasan',
    'sku_bermasalah',
    'pola_fraud',
    'rekomendasi_pdca'
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  styleDataSheet_(sheet, {
    headerBg: '#4c1d95',
    currencyCols: [8],
    minWidth: 140,
    maxWidth: 360
  });
}

function setupDashboardSheet_(ss) {
  let dash = ss.getSheetByName('dashboard_monitoring');
  if (!dash) {
    dash = ss.insertSheet('dashboard_monitoring');
  } else {
    dash.clear();
    dash.getCharts().forEach(c => dash.removeChart(c));
    dash.getBandings().forEach(b => b.remove());
  }

  dash.setHiddenGridlines(true);

  // Set lebar kolom A..J terdistribusi rapi ke kanan
  const colWidths = [30, 175, 175, 175, 175, 175, 175, 175, 175, 30];
  colWidths.forEach((w, i) => dash.setColumnWidth(i + 1, w));

  // Banner Judul
  dash.getRange('B2:I2').merge()
    .setValue('DASHBOARD MONITORING RETUR, KLAIM & FRAUD TRIAGE — TOKO UMKM')
    .setBackground('#0f172a')
    .setFontColor('#ffffff')
    .setFontFamily('Segoe UI')
    .setFontSize(15)
    .setFontWeight('bold')
    .setHorizontalAlignment('left')
    .setVerticalAlignment('middle');
  dash.setRowHeight(2, 44);

  dash.getRange('B3:I3').merge()
    .setValue('Sinkronisasi Otomatis n8n • Data Real-Time dari master_orders, tracker_klaim, rekap_keuangan, dan analisis_retur (Gemini AI)')
    .setBackground('#1e293b')
    .setFontColor('#cbd5e1')
    .setFontFamily('Segoe UI')
    .setFontSize(10)
    .setVerticalAlignment('middle');
  dash.setRowHeight(3, 26);

  // KPI Cards (Baris 5-6)
  const kpis = [
    { col: 'B', label: 'TOTAL PESANAN', formula: '=MAX(0, COUNTA(master_orders!A2:A))', bg: '#eff6ff', fg: '#1d4ed8', fmt: '#,##0' },
    { col: 'C', label: 'TOTAL KLAIM RETUR', formula: '=MAX(0, COUNTA(tracker_klaim!B2:B))', bg: '#f8fafc', fg: '#0f172a', fmt: '#,##0' },
    { col: 'D', label: 'JALUR HIJAU (AUTO)', formula: '=COUNTIF(tracker_klaim!H2:H, "HIJAU")', bg: '#dcfce7', fg: '#166534', fmt: '#,##0' },
    { col: 'E', label: 'JALUR KUNING (HITL)', formula: '=COUNTIF(tracker_klaim!H2:H, "KUNING")', bg: '#fef3c7', fg: '#92400e', fmt: '#,##0' },
    { col: 'F', label: 'JALUR MERAH (FRAUD)', formula: '=COUNTIF(tracker_klaim!H2:H, "MERAH")', bg: '#fee2e2', fg: '#991b1b', fmt: '#,##0' },
    { col: 'G', label: 'GAGAL VALIDASI', formula: '=COUNTIF(tracker_klaim!H2:H, "GAGAL_VALIDASI")', bg: '#f1f5f9', fg: '#475569', fmt: '#,##0' },
    { col: 'H', label: 'TOTAL REFUND', formula: '=SUM(rekap_keuangan!E2:E)', bg: '#fef2f2', fg: '#b91c1c', fmt: '"Rp"#,##0' },
    { col: 'I', label: 'FRAUD DICEGAH', formula: '=SUMIF(tracker_klaim!H2:H, "MERAH", tracker_klaim!F2:F)', bg: '#ecfdf5', fg: '#047857', fmt: '"Rp"#,##0' }
  ];

  dash.setRowHeight(5, 24);
  dash.setRowHeight(6, 42);
  kpis.forEach(k => {
    dash.getRange(`${k.col}5`)
      .setValue(k.label)
      .setBackground(k.bg)
      .setFontColor(k.fg)
      .setFontFamily('Segoe UI')
      .setFontSize(8.5)
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('bottom');

    dash.getRange(`${k.col}6`)
      .setFormula(k.formula)
      .setNumberFormat(k.fmt)
      .setBackground(k.bg)
      .setFontColor(k.fg)
      .setFontFamily('Segoe UI')
      .setFontSize(16)
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');

    dash.getRange(`${k.col}5:${k.col}6`)
      .setBorder(true, true, true, true, false, false, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);
  });

  // Tabel Rekap Distribusi Jalur (B8:E13) — sumber Chart 1 & 2
  dash.getRange('B8:E8').merge()
    .setValue('REKAP DISTRIBUSI KLAIM & REFUND PER JALUR')
    .setBackground('#1e3a8a')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(10)
    .setVerticalAlignment('middle');
  dash.setRowHeight(8, 28);

  const rekapJalurHeaders = [['Jalur', 'Jumlah Klaim', 'Total Nominal Klaim', 'Total Refund Disetujui']];
  dash.getRange('B9:E9').setValues(rekapJalurHeaders)
    .setBackground('#e2e8f0').setFontWeight('bold').setHorizontalAlignment('center');

  const rekapJalurRows = [
    ['HIJAU', '=COUNTIF(tracker_klaim!H2:H,"HIJAU")', '=SUMIF(tracker_klaim!H2:H,"HIJAU",tracker_klaim!F2:F)', '=SUMIF(rekap_keuangan!C2:C,"HIJAU",rekap_keuangan!E2:E)'],
    ['KUNING', '=COUNTIF(tracker_klaim!H2:H,"KUNING")', '=SUMIF(tracker_klaim!H2:H,"KUNING",tracker_klaim!F2:F)', '=SUMIF(rekap_keuangan!C2:C,"KUNING",rekap_keuangan!E2:E)'],
    ['MERAH', '=COUNTIF(tracker_klaim!H2:H,"MERAH")', '=SUMIF(tracker_klaim!H2:H,"MERAH",tracker_klaim!F2:F)', '=SUMIF(rekap_keuangan!C2:C,"MERAH",rekap_keuangan!E2:E)'],
    ['GAGAL_VALIDASI', '=COUNTIF(tracker_klaim!H2:H,"GAGAL_VALIDASI")', '=SUMIF(tracker_klaim!H2:H,"GAGAL_VALIDASI",tracker_klaim!F2:F)', 0]
  ];
  dash.getRange('B10:E13').setValues(rekapJalurRows);
  dash.getRange('C10:C13').setNumberFormat('#,##0').setHorizontalAlignment('center');
  dash.getRange('D10:E13').setNumberFormat('"Rp"#,##0').setHorizontalAlignment('right');
  dash.getRange('B8:E13').setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);

  // Tabel Rekap per SKU (F8:I14)
  dash.getRange('F8:I8').merge()
    .setValue('REKAP KLAIM PER PRODUK (SKU)')
    .setBackground('#0f766e')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(10)
    .setVerticalAlignment('middle');

  dash.getRange('F9:I9').setValues([['SKU', 'Nama Produk', 'Jumlah Klaim', 'Total Nominal']])
    .setBackground('#e2e8f0').setFontWeight('bold').setHorizontalAlignment('center');

  const skuRows = [
    ['PRG-KRM-PTH-20', 'Piring Keramik Putih 20cm', '=COUNTIF(tracker_klaim!D2:D,F10)', '=SUMIF(tracker_klaim!D2:D,F10,tracker_klaim!F2:F)'],
    ['SET-GLS-KCA-06', 'Set 6 Gelas Kaca Kristal', '=COUNTIF(tracker_klaim!D2:D,F11)', '=SUMIF(tracker_klaim!D2:D,F11,tracker_klaim!F2:F)'],
    ['MGK-KRM-HTM-15', 'Mangkok Keramik Hitam 15cm', '=COUNTIF(tracker_klaim!D2:D,F12)', '=SUMIF(tracker_klaim!D2:D,F12,tracker_klaim!F2:F)'],
    ['VAS-KCA-BNG-25', 'Vas Bunga Kaca Bening 25cm', '=COUNTIF(tracker_klaim!D2:D,F13)', '=SUMIF(tracker_klaim!D2:D,F13,tracker_klaim!F2:F)']
  ];
  dash.getRange('F10:I13').setValues(skuRows);
  dash.getRange('H10:H13').setNumberFormat('#,##0').setHorizontalAlignment('center');
  dash.getRange('I10:I13').setNumberFormat('"Rp"#,##0').setHorizontalAlignment('right');
  dash.getRange('F8:I13').setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);

  // Panel Ringkasan Analisis AI (dari tab analisis_retur, diupdate oleh n8n seperti P13)
  dash.getRange('B15:I15').merge()
    .setValue('ANALISIS & REKOMENDASI PDCA OTOMATIS (GEMINI AI VIA N8N)')
    .setBackground('#4c1d95')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(10)
    .setVerticalAlignment('middle');
  dash.setRowHeight(15, 28);

  const aiRows = [
    ['Terakhir Diperbarui', '=IFERROR(analisis_retur!B2, "Belum dijalankan di n8n")'],
    ['Ringkasan Kondisi Retur', '=IFERROR(analisis_retur!K2, "Jalankan Sub-Alur Analisis AI di n8n untuk mengisi ringkasan otomatis.")'],
    ['SKU Paling Bermasalah', '=IFERROR(analisis_retur!L2, "-")'],
    ['Indikasi Pola Fraud', '=IFERROR(analisis_retur!M2, "-")'],
    ['Rekomendasi PDCA', '=IFERROR(analisis_retur!N2, "-")']
  ];
  aiRows.forEach((r, idx) => {
    const rowNum = 16 + idx;
    dash.getRange(`B${rowNum}:C${rowNum}`).merge().setValue(r[0])
      .setBackground('#f5f3ff').setFontWeight('bold').setFontColor('#4c1d95').setVerticalAlignment('middle');
    dash.getRange(`D${rowNum}:I${rowNum}`).merge().setFormula(r[1])
      .setBackground('#ffffff').setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP).setVerticalAlignment('middle');
    dash.setRowHeight(rowNum, idx === 4 ? 64 : 36);
  });
  dash.getRange('B15:I20').setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);

  // Chart 1 (Native Pie Chart): Distribusi Klaim per Jalur (ditempatkan di B22)
  const pieChart = dash.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(dash.getRange('B9:C13'))
    .setPosition(22, 2, 0, 0)
    .setOption('title', 'Distribusi Klaim Retur per Jalur')
    .setOption('pieHole', 0.4)
    .setOption('colors', ['#22c55e', '#f59e0b', '#ef4444', '#94a3b8'])
    .setOption('width', 680)
    .setOption('height', 340)
    .build();
  dash.insertChart(pieChart);

  // Chart 2 (Native Column Chart): Klaim per SKU (ditempatkan di F22)
  const barChart = dash.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(dash.getRange('G9:H13'))
    .setPosition(22, 6, 0, 0)
    .setOption('title', 'Jumlah Klaim Retur per Produk (SKU)')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#2563eb'])
    .setOption('width', 680)
    .setOption('height', 340)
    .build();
  dash.insertChart(barChart);
}
