// Ikon garis 24x24, satu gaya: ujung bulat, tebal 1.9
const P = {
  mempelai: '<circle cx="9" cy="8" r="3.4"/><path d="M3 20c0-3.6 2.6-6 6-6s6 2.4 6 6M15.5 4.9a3.4 3.4 0 0 1 0 6.2M17.6 14.4c2 .8 3.4 2.8 3.4 5.6"/>',
  rundown: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M8 2.8V7M16 2.8V7M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17.2h.01M12 17.2h.01"/>',
  galeri: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.8"/><circle cx="9" cy="9" r="1.8"/><path d="m4 17 4.6-4.4 4 3.8 2.6-2.4 5 4.6"/>',
  photobox: '<path d="M4 8h3.2L8.8 5h6.4l1.6 3H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.4" r="3.6"/>',
  ucapan: '<rect x="3" y="5" width="18" height="14" rx="2.6"/><path d="m3.8 7 8.2 6 8.2-6"/>',
  hadiah: '<rect x="3.5" y="8" width="17" height="4.4" rx="1"/><path d="M5 12.4V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.6M12 8v13M12 8C10 8 7 7.4 7 5.2 7 3.8 8 3 9.2 3 11 3 12 5.4 12 8c0-2.6 1-5 2.8-5C16 3 17 3.8 17 5.2 17 7.4 14 8 12 8Z"/>',
  hati: '<path d="M12 20S3.8 15.2 3.8 9.4A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 8.2 2.2C20.2 15.2 12 20 12 20Z"/>',
  cerita: '<path d="M12 6.4C10 4.8 7 4.4 3.6 4.8v13.4c3.4-.4 6.4 0 8.4 1.6 2-1.6 5-2 8.4-1.6V4.800c-3.400-.4-6.400 0-8.400 1.600ZM12 6.400V19.800"/>',
  tanya: '<path d="M20.500 11.600c0 4.300-3.800 7.600-8.500 7.600-1.100 0-2.200-.2-3.200-.5L4.200 20l1.300-3.600a7 7 0 0 1-2-4.800C3.500 7.300 7.300 4 12 4s8.500 3.300 8.500 7.600Z"/><path d="M8.500 11.600h.01M12 11.600h.01M15.500 11.600h.01"/>',
  musik: '<circle cx="7" cy="17.400" r="2.800"/><circle cx="17" cy="15.400" r="2.800"/><path d="M9.800 17.400V6l10-2v11.400"/>',
  bisu: '<circle cx="7" cy="17.400" r="2.800"/><path d="M9.800 17.400V9.800M9.800 6l10-2v7M4 4l16 16"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', lanjut: '<path d="m9 5 7 7-7 7"/>', balik: '<path d="m15 5-7 7 7 7"/>', tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
  lentera: '<rect x="5.5" y="5.2" width="13" height="13.6" rx="5.4"/><path d="M12 2.4v2.800M12 18.800v2.800M9 5.200h6M9 18.800h6M5.800 9.700h12.400M5.800 14.300h12.400"/>', jalan: '<path d="M12 21s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11Z"/><circle cx="12" cy="10" r="2.300"/>',
};
export const ikon = (n, k = '') => `<svg class="ikon ${k}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
