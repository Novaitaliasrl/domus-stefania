# Domus Stefania

Sito statico in italiano, inglese e spagnolo. Netlify esegue `node src/build.mjs` a ogni push su `main` e pubblica `dist/`.

- `src/config.mjs`: contatti, codice Octorate, ID di Google Analytics 4 (`ga4`), punteggi delle recensioni
- `src/rooms.mjs`: le cinque camere, con il codice camera di Octorate
- `src/text.mjs`: tutti i testi nelle tre lingue
- `src/images.mjs`: nomi dei file e testi alternativi; le immagini WebP sono in `static/img`

Finché `ga4` è vuoto non parte nessun tracciamento e il banner cookie non compare. Eventi inviati dopo il consenso: `begin_checkout`, `book_direct_click`, `whatsapp_click`, `phone_click`, `email_click`, `transfer_click`, `tour_click`, `reviews_click`, `map_open`.
