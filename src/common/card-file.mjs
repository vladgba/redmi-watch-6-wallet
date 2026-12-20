import { formats } from './catalog.mjs'
import { parseCards } from './wallet.mjs'

const uri = 'internal://files/data/wallet.mjson'
const previousUri = 'internal://files/data/wallet.json'

export function loadCards(file, success, fail) {
  function read(source) {
    file.readText({
      uri: source,
      success: data => {
        let cards
        try {
          cards = parseCards(data.text, formats)
        } catch (error) {
          return fail(error.message)
        }
        success(cards)
      },
      fail: (data, code) => {
        if (Number(code) !== 301) return fail('Не удалось прочитать карты')
        if (source === uri) return read(previousUri)
        success([])
      }
    })
  }
  read(uri)
}

export function storeCards(file, cards, success, fail) {
  file.writeText({ uri, text: JSON.stringify(cards), success, fail })
}
