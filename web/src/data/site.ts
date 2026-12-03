/**
 * Inhaltliche Fakten zur Ferienwohnung – übernommen aus der bestehenden PHP-Seite
 * (ansicht.php, preise.php, bansin.php). Eine Quelle für alle Seiten.
 */
export const site = {
  name: 'Villa Cosima',
  place: 'Bansin',
  region: 'Usedom · Ostsee',
  title: 'Villa Cosima · Ferienwohnung in Bansin an der Ostsee',
  description:
    'Gemütliche Ferienwohnung in der Villa Cosima im Seebad Bansin auf Usedom – 500 Meter bis zum Strand, Platz für bis zu vier Personen.',
  address: { street: 'Badstr. 18', zip: '17429', city: 'Bansin' },
  // Bestehende Seiten der Produktiv-Website (Buchung & Rechtliches bleiben dort).
  links: {
    booking: 'https://www.bansin.com/onlinereservierung.php',
    calendar: 'https://www.bansin.com/preise.php',
    imprint: 'https://www.bansin.com/impressum.php',
    arrival: 'https://www.bansin.com/anreise.php',
  },
} as const;

export const facts = [
  { value: 43, unit: 'm²', label: 'Wohnfläche im 1. Stock' },
  { value: 4, unit: 'Pers.', label: 'Schlafraum & Wohn-/Schlafraum' },
  { value: 500, unit: 'm', label: 'zum Strand – fünf Minuten zu Fuß' },
  { value: 200, unit: 'Mbit/s', label: 'WLAN für Regentage' },
] as const;

export const seasons = [
  { key: 'VS', name: 'Vorsaison', price: 52, range: '01.01. – 18.03.', mood: 'Klare Luft, leere Promenade' },
  { key: 'ZS', name: 'Zwischensaison', price: 75, range: '09.05. – 30.06.', mood: 'Lange Abende, warmer Sand' },
  { key: 'HS', name: 'Hauptsaison', price: 80, range: '01.07. – 08.09.', mood: 'Strandkorb, Eis, Sonnenbrand' },
] as const;

export const priceTable = [
  { range: '01.01. – 18.03.', price: 52 },
  { range: '19.03. – 02.04.', price: 60 },
  { range: '03.04. – 08.05.', price: 65 },
  { range: '09.05. – 30.06.', price: 75 },
  { range: '01.07. – 08.09.', price: 80 },
] as const;

export const amenities = {
  Küche: [
    'Küchenzeile',
    'Herd & Backofen',
    'Kühlschrank mit Gefrierfach',
    'Geschirrspüler',
    'Mikrowelle',
    'Kaffeemaschine',
    'Toaster & Wasserkocher',
  ],
  Wohnen: [
    'Fernseher (SAT/Kabel)',
    'DVD-, CD-Player & Radio',
    'Stereoanlage',
    'Schlafsofa',
    'Safe',
    'Babybett & Kinderhochstuhl',
  ],
  Bad: ['Dusche & WC', 'Haarfön', 'Bügeleisen & Brett'],
} as const;
