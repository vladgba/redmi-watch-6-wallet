import { formats } from './catalog.mjs'
import { storeRules } from './store-rules.mjs'

const fixedLengths = { EAN13: 13, EAN8: 8, UPC: 12, ITF14: 14 }
const rules = {
  CODE128: { pattern: /^[\x20-\x7e]+$/, hint: 'Латинские буквы, цифры и знаки' },
  CODE39: { pattern: /^[0-9A-Za-z .$/+%\-]+$/, hint: 'Латиница, цифры, пробел и -.$/+%', maxLength: 28 },
  CODE93: { pattern: /^[0-9A-Z .$/+%\-]+$/, hint: 'A–Z, цифры, пробел и -.$/+%', maxLength: 50 },
  CODABAR: {
    pattern: /^(?:[0-9.$:+/\-]+|[A-D][0-9.$:+/\-]+[A-D])$/i,
    hint: 'Цифры и -.$:/+. A–D допустимы по краям'
  },
  INT2OF5: { pattern: /^[0-9]+$/, hint: 'Только цифры, до 52', maxLength: 52 },
  MSI: { pattern: /^[0-9]+$/, hint: 'Только цифры, до 40', maxLength: 40 },
  EAN5: { pattern: /^[0-9]{5}$/, hint: 'Ровно 5 цифр' }
}
function storeRule(card) {
  let id = card.storeId
  if (!id && /^(магнит( плюс)?|magnit( plus)?)$/i.test(card.title.trim())) id = 'magnit'
  const rule = Object.prototype.hasOwnProperty.call(storeRules, id) ? storeRules[id] : null
  return rule && rule.format === card.format ? rule : null
}

export function usesNumericInput(card) {
  return Boolean(storeRule(card))
}

function validStoreNumber(value, rule) {
  return /^[0-9]+$/.test(value) && (!rule.length || value.length === rule.length)
}

export function storeInput(card) {
  const rule = storeRule(card)
  if (!rule || !rule.prefix) return card.content
  const content = card.content.trim()
  const suffix = rule.suffix || ''
  if (content.toUpperCase().startsWith(rule.prefix) && content.endsWith(suffix)) {
    const number = content.slice(rule.prefix.length, content.length - suffix.length)
    if (validStoreNumber(number, rule)) return number
  }
  return content
}

export function formatStoreInput(card) {
  const rule = storeRule(card)
  if (!rule || !rule.groups || !/^[0-9]+$/.test(card.content)) return card.content
  const parts = []
  let offset = 0
  while (offset < card.content.length) {
    const size = rule.groups[Math.min(parts.length, rule.groups.length - 1)]
    parts.push(card.content.slice(offset, offset + size))
    offset += size
  }
  return parts.join(' ')
}

export function codeHint(card) {
  const store = storeRule(card)
  if (store) return store.hint || 'Введите цифры под штрихкодом'
  if (!card.format) return 'Выберите формат кода'
  const length = fixedLengths[card.format]
  if (length) return (length - 1) + ' или ' + length + ' цифр'
  const rule = rules[card.format]
  return rule ? rule.hint : 'Введите содержимое кода'
}

export function normalizeStoreContent(card) {
  const rule = storeRule(card)
  if (rule && rule.prefix) {
    const number = storeInput(card)
    if (validStoreNumber(number, rule)) return rule.prefix + number + (rule.suffix || '')
  }
  return card.content
}

export function validateContent(format, value) {
  if (typeof value !== 'string' || !value.trim()) return 'Введите код'
  if (value.length > 180) return 'Слишком длинный код'
  if (!formats.includes(format)) return 'Неизвестный формат'

  const length = fixedLengths[format]
  if (length) {
    if (/[^0-9]/.test(value) || (value.length !== length - 1 && value.length !== length)) {
      return 'Нужно ' + (length - 1) + ' или ' + length + ' цифр'
    }
    if (value.length === length) {
      let sum = 0
      for (let i = length - 2, weight = 3; i >= 0; i--, weight = 4 - weight) {
        sum += Number(value[i]) * weight
      }
      if (Number(value[length - 1]) !== (10 - sum % 10) % 10) return 'Неверная контрольная цифра'
    }
  }

  const rule = rules[format]
  if (rule && (!rule.pattern.test(value) || value.endsWith('\n') || value.endsWith('\r'))) return rule.hint
  if (rule && rule.maxLength && value.length > rule.maxLength) return 'Штрихкод не помещается на экране'
  return ''
}

export function validateCard(card) {
  const rule = storeRule(card)
  if (rule && !validStoreNumber(storeInput(card), rule)) return codeHint(card)
  return validateContent(card.format, normalizeStoreContent(card))
}
