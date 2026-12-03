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
  // Alle Seiten sind Teil des statischen Builds – keine Abhängigkeit zur PHP-Site.
  links: {
    booking: '/anfrage',
    calendar: '/belegung',
    imprint: '/impressum',
    arrival: '/anreise',
  },
  // Angaben nach § 5 DDG – übernommen aus impressum.php.
  landlord: {
    name: 'Roland Lademann',
    street: 'Am Rehpfad 16 A',
    zip: '16321',
    city: 'Bernau',
    phone: '033 387 580 10',
    mobile: '0163 439 22 95',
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
  { range: '09.09. – 18.10.', price: 75 },
  { range: '19.10. – 31.12.', price: 60 },
] as const;

/**
 * Preis-Zeiträume als MMDD-Bereiche (Quelle: preise.php) – für den Kalender.
 * Reihenfolge = priceTable.
 */
export const pricePeriods = [
  { from: 101, to: 318, price: 52 },
  { from: 319, to: 402, price: 60 },
  { from: 403, to: 508, price: 65 },
  { from: 509, to: 630, price: 75 },
  { from: 701, to: 908, price: 80 },
  { from: 909, to: 1018, price: 75 },
  { from: 1019, to: 1231, price: 60 },
] as const;

export function priceFor(month: number, day: number): number {
  const md = month * 100 + day;
  return pricePeriods.find((p) => md >= p.from && md <= p.to)?.price ?? pricePeriods[0].price;
}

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
