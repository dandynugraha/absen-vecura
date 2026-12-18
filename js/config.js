/* Settings for the attendance page.
   endpoint = the Google Apps Script web app URL (…/exec).
   The spreadsheet itself is NEVER referenced here: the script is bound to the
   sheet, so this file gives nobody a way to open it.
   Each event writes to its own tab in that spreadsheet: `sheet` is the tab name,
   created automatically the first time somebody fills the form for that event. */
window.VCF_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbyif1pAxPMAkbvZQ6YRtVgsZ_62zilNti7gjDmsxN7cxv1Up8HDLjjOaRVfwxRpN9I/exec',
  referral: 'MUHAMMADDANDY-VCF26',
  events: [
    { id: 'ppm18', label: 'PPM Baitul Ilmi, 18 Desember 2026',
      note: 'Sesi tatap muka di asrama', date: '2026-12-18', format: 'Offline',
      sheet: 'PPM Baitul Ilmi 18 Des' },
    { id: 'online23', label: 'Sesi online, 23 Desember 2026',
      note: 'Lewat Zoom, 09.00-12.00 WIB', date: '2026-12-23', format: 'Online',
      sheet: 'Online 23 Des' }
  ]
};
