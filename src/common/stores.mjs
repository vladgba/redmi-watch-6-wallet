import { storeRules } from './store-rules.mjs'

function preset(title, storeId) {
  return { title, storeId, format: storeRules[storeId].format }
}

export const storeGroups = [
  {
    title: 'Россия',
    stores: [
      { title: 'Пятёрочка', format: 'QR' },
      { title: 'Перекрёсток', format: 'QR' },
      preset('Пятёрочка · пластик', '5ka'),
      preset('Перекрёсток · пластик', 'perekrestok'),
      preset('Магнит', 'magnit'),
      preset('Лента', 'lenta'),
      { title: 'ВкусВилл', format: 'QR' },
      preset('Агрокомплекс', 'agrokomplex'),
      preset('Апрель', 'april'),
      preset('Ашан', 'auchan'),
      preset('Верный', 'vernij'),
      preset('Детский мир', 'detmir'),
      preset('Карусель', 'karusel'),
      preset('Максидом', 'maksimdom'),
      preset('МЕТРО', 'metro'),
      preset('О’КЕЙ', 'okay'),
      preset('Спортмастер', 'sportmaster'),
      preset('Фармленд', 'farmlend'),
      preset('Фикс Прайс', 'fixprice'),
      preset('Эдельвейс', 'edelweis'),
      preset('O’STIN', 'ostin'),
      preset('Selgros', 'selgros'),
      preset('SPAR', 'spar'),
      preset('Ситилинк', 'citilink')
    ]
  },
  {
    title: 'Украина',
    stores: [
      { title: 'АТБ' },
      { title: 'Сільпо', format: 'QR' },
      { title: 'NOVUS', format: 'QR' },
      { title: 'VARUS' },
      { title: 'Фора', format: 'QR' }
    ]
  },
  {
    title: 'Беларусь',
    stores: [
      preset('Евроопт · Еплюс', 'euroopt'),
      { title: 'Соседи · Купилка' },
      { title: 'Корона' },
      { title: 'Гиппо · АсобаЯ' },
      { title: 'Белмаркет' }
    ]
  },
  {
    title: 'Другие',
    stores: [
      { title: 'BILLA', format: 'EAN13' },
      { title: 'Kaufland', format: 'QR' }
    ]
  }
]
