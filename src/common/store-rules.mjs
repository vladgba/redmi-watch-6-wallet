// Adapted from MelianMiko's ZeppOS Wallet. See zeppos-wallet-notice.txt.
const ean13 = { format: 'EAN13', length: 13, groups: [1, 6], hint: '13 цифр под штрихкодом' }

export const storeRules = {
  '5ka': { ...ean13, hint: 'Пластиковая карта: 13 цифр под штрихкодом' },
  auchan: ean13,
  lenta: { format: 'CODE128', groups: [3] },
  metro: { format: 'INT2OF5', length: 22, groups: [3], hint: '22 цифры под штрихкодом' },
  perekrestok: { ...ean13, hint: 'Пластиковая карта: 13 цифр под штрихкодом' },
  magnit: { format: 'QR', length: 16, groups: [4], prefix: 'E', hint: '16 цифр. E добавится автоматически' },
  sportmaster: ean13,
  okay: { ...ean13, groups: [2, 2, 3] },
  citilink: { format: 'CODE39', groups: [3] },
  fixprice: ean13,
  detmir: { format: 'CODE128', groups: [4] },
  ostin: ean13,
  vernij: ean13,
  selgros: { format: 'CODE128', length: 13, groups: [3], prefix: '20', suffix: '0',
    hint: '13 цифр. Служебные цифры добавятся' },
  agrokomplex: ean13,
  farmlend: { format: 'CODE128', prefix: 'FLEND2012Y', hint: 'Введите цифры, префикс добавится' },
  edelweis: ean13,
  april: { ...ean13, hint: 'Пластиковая карта: 13 цифр под штрихкодом' },
  karusel: { ...ean13, hint: 'Пластиковая карта: 13 цифр под штрихкодом' },
  maksimdom: { format: 'CODE39', length: 7, prefix: 'DK', hint: '7 цифр. DK добавится автоматически' },
  euroopt: { format: 'CODE128' },
  spar: { format: 'QR', groups: [4] }
}
