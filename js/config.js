/* Settings for the attendance page.
   endpoint = the Google Apps Script web app URL (…/exec).
   The spreadsheet itself is NEVER referenced here: the script is bound to the
   sheet, so this file gives nobody a way to open it.
   Each event writes to its own tab in that spreadsheet: `sheet` is the tab name,
   created automatically the first time somebody fills the form for that event.
   `campus` and `program`, when present, prefill those two questions so most
   people in the room only have to confirm them. */
window.VCF_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbyif1pAxPMAkbvZQ6YRtVgsZ_62zilNti7gjDmsxN7cxv1Up8HDLjjOaRVfwxRpN9I/exec',
  referral: 'MUHAMMADDANDY-VCF26',
  events: [
    { id: 'unila31', label: 'Farmasi Unila, 31 Desember 2026',
      note: 'Tatap muka di Waku Caffe and Place, Bandar Lampung', date: '2026-12-31',
      format: 'Offline', sheet: 'Farmasi Unila 31 Des',
      campus: 'Universitas Lampung', program: 'Fakultas Kedokteran, Farmasi' },
    { id: 'biosta07', label: 'Vecura Bioinformatics Meetup, 7 Januari 2027',
      note: 'Online lewat Zoom, 13.00-15.00 WIB', date: '2027-01-07',
      format: 'Online', sheet: 'BIOSTA Online 7 Jan' },
    { id: 'ppm18', label: 'PPM Baitul Ilmi, 18 Desember 2026',
      note: 'Sesi tatap muka di asrama, sudah lewat', date: '2026-12-18', format: 'Offline',
      sheet: 'PPM Baitul Ilmi 18 Des', campus: 'IPB University' }
  ]
};
