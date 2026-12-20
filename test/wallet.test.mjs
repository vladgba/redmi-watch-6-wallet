import test from 'node:test'
import assert from 'node:assert/strict'
import { printCode } from '../src/common/printing.mjs'
import { formatStoreInput, normalizeStoreContent, storeInput, validateCard, validateContent } from '../src/common/validate.mjs'
import { formats, formatGroups } from '../src/common/catalog.mjs'
import { samples } from './fixtures.mjs'
import { storeGroups } from '../src/common/stores.mjs'
import { storeRules } from '../src/common/store-rules.mjs'
import { parseCards, brightnessController } from '../src/common/wallet.mjs'

test('all fifteen formats render inside the watch display', () => {
  assert.equal(new Set(formats).size, 15)
  assert.deepEqual(formatGroups.flatMap(group => group.formats).sort(), formats.slice().sort())
  for (const { format, content } of samples) {
    assert.equal(validateContent(format, content), '', format)
    const marks = printCode(format, content)
    if (format === 'QR') {
      assert.deepEqual(marks, [])
      continue
    }
    assert.ok(marks.length > 10, format)
    for (const { style } of marks) {
      const [x, y, w, h] = style.match(/-?\d+/g).map(Number)
      assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 432 && y + h <= 514, format)
    }
  }
})

test('EAN codes render repeatedly without retaining the previous drawing', () => {
  const cases = samples.filter(card => card.format.startsWith('EAN'))
  const originals = cases.map(({ format, content }) => printCode(format, content))
  for (let i = 0; i < 250; i++) {
    for (const [j, { format, content }] of cases.entries()) {
      const bars = printCode(format, content)
      assert.deepEqual(bars, originals[j])
      assert.notEqual(bars, originals[j])
    }
  }
  assert.throws(() => printCode('EAN13', '5901234123458'), /контрольная цифра/)
  assert.throws(() => printCode('EAN8', '00000001'), /контрольная цифра/)
  assert.throws(() => printCode('EAN5', '12X45'), /Неверный код/)
})

test('older card files retain names, payloads and numeric leading zeros', () => {
  const cards = parseCards(JSON.stringify([
    { title: 'Market', format: 'qr', content: '000123', index: 4, filename: 'old.png' },
    { icon: 'billa', format: 'EAN13', content: '5901234123457' }
  ]), formats)
  assert.deepEqual(cards, [
    { title: 'Market', format: 'QR', content: '000123' },
    { title: 'billa', format: 'EAN13', content: '5901234123457' }
  ])
  assert.throws(() => parseCards('{"cards":[]}', formats), /список/)
})

test('leaving the scanner restores brightness and automatic mode', async () => {
  const calls = []
  const api = {
    getMode({ success }) { success({ mode: 1 }) },
    getValue({ success }) { success({ value: 72 }) },
    setMode({ mode, success }) { calls.push(mode); success() },
    setValue({ value, success }) { calls.push(value); success() }
  }
  const boost = brightnessController(api)
  await boost(true)
  await boost(false)
  assert.deepEqual(calls, [0, 255, 72, 1])
})

test('Magnit adds a single uppercase prefix and keeps leading zeroes', () => {
  const number = '0123456789012345'
  const card = { title: 'Покупки', format: 'QR', storeId: 'magnit', content: number }
  for (const content of [number, 'E' + number, 'e' + number]) {
    const input = { ...card, content }
    assert.equal(validateCard(input), '')
    assert.equal(normalizeStoreContent(input), 'E' + number)
  }
  assert.match(validateCard({ ...card, content: number.slice(1) }), /16 цифр/)
  const [legacy] = parseCards(JSON.stringify([{ title: 'Магнит', format: 'QR', content: number }]), formats)
  assert.equal(legacy.content, 'E' + number)
  assert.equal(normalizeStoreContent({ ...card, format: 'CODE128' }), number)
})

test('card validation rejects unsupported characters before saving', () => {
  assert.match(validateContent('CODE128', 'тест'), /Латинские/)
  assert.match(validateContent('CODE93', 'abc'), /A–Z/)
  assert.match(validateContent('EAN5', '12X45'), /5 цифр/)
  assert.match(validateContent('INT2OF5', '123a'), /Только цифры/)
  assert.match(validateContent('MSI', '12 3'), /Только цифры/)
  assert.match(validateContent('CODABAR', 'A123'), /A–D/)
})

test('all upstream shop settings are available and prefix rules round-trip', () => {
  const stores = storeGroups.flatMap(group => group.stores).filter(store => store.storeId)
  assert.deepEqual(stores.map(store => store.storeId).sort(), Object.keys(storeRules).sort())
  for (const [id, input, payload] of [
    ['selgros', '0123456789012', '2001234567890120'],
    ['farmlend', '01234', 'FLEND2012Y01234'],
    ['maksimdom', '0123456', 'DK0123456']
  ]) {
    const card = { ...stores.find(store => store.storeId === id), content: input }
    assert.equal(validateCard(card), '')
    assert.equal(normalizeStoreContent(card), payload)
    assert.equal(storeInput({ ...card, content: payload }), input)
    assert.equal(normalizeStoreContent({ ...card, content: payload }), payload)
  }
  const metro = { ...stores.find(store => store.storeId === 'metro'), content: '0123456789012345678901' }
  assert.equal(validateCard(metro), '')
  assert.match(validateCard({ ...metro, content: '123' }), /22 цифры/)
  assert.equal(formatStoreInput(metro), '012 345 678 901 234 567 890 1')
})
