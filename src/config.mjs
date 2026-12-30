// Impostazioni del sito. Dopo una modifica basta il push: Netlify rigenera le pagine.
export const CFG = {
  site: 'https://www.domusstefania.com',
  // ID di Google Analytics 4 (formato G-XXXXXXXXXX). Finché è vuoto non parte nessun tracciamento e il banner cookie non compare.
  ga4: '',
  // Token di Google Search Console già presente sul vecchio sito Wix.
  gsc: 'O1upOZdsrp2OzZl1-ZAIMh-yKghOnqBWtJmNiVM2FlQ',
  engine: 'https://book.octorate.com/octobook/site/reservation/result.xhtml',
  engineCode: '810793',
  phone: '+393783073909', phoneLabel: '+39 378 307 3909', wa: '393783073909',
  email: 'domusstefania@gmail.com',
  lat: 41.9071569, lng: 12.4531789,
  booking: 'https://www.booking.com/hotel/it/domus-stefania-guest-house.html',
  google: 'https://www.google.com/maps/search/?api=1&query=Domus+Stefania+Vatican+Guest+House',
  transfer: 'https://widgets.bokun.io/online-sales/a4b6d999-01bd-47d4-8bcd-c753d16839be/product-list/85587?page=1',
  tours: 'https://widgets.bokun.io/online-sales/a4b6d999-01bd-47d4-8bcd-c753d16839be/product-list/81925?page=1',
  // Punteggi letti il 30 dicembre 2026
  scores: { booking: 9.6, bookingCount: 323, location: 9.8, clean: 9.7, staff: 9.8, wifi: 10, google: 4.8, googleCount: 22 },
};
