import { encodeLinear, drawPdf, encodeMatrix, encodeAztec } from './encoders.generated.mjs'

import { formats } from './catalog.mjs'

function linearBits(format, content) {
  const output = {}
  let symbology = format
  let value = content
  if (format === 'INT2OF5') {
    symbology = 'ITF'
    if (value.length % 2 !== 0) value = '0' + value
  }
  encodeLinear(output, value, { format: symbology, flat: true, displayValue: false })
  return output.encodings.map(segment => segment.data).join('')
}

function pdfRectangles(content) {
  const rects = []
  const lastRun = new Map()
  const context = {
    scale() {},
    fillRect(x, y, width, height) {
      const key = x + ':' + width
      const prior = lastRun.get(key)
      if (prior && prior[1] + prior[3] === y) {
        prior[3] += height
        return
      }
      const run = [x, y, width, height]
      lastRun.set(key, run)
      rects.push(run)
    }
  }
  const target = { width: 0, height: 0, getContext() { return context } }
  try {
    drawPdf(content, target)
  } catch (error) {
    throw new Error('Не удалось закодировать текст в PDF417')
  }
  if (!rects.length) throw new Error('Пустой PDF417')
  return { width: target.width, height: target.height, rects }
}

function rectangle(x, y, w, h) {
  return { style: 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px' }
}

function matrixMarks({ width, height }, isDark, title) {
  const scale = Math.floor(406 / (Math.max(width, height) + 4))
  if (scale < 2) throw new Error('Слишком длинный ' + title)
  const left = Math.floor((432 - width * scale) / 2)
  const top = Math.floor((514 - height * scale) / 2)
  const marks = []
  for (let y = 0; y < height; y++) {
    let x = 0
    while (x < width) {
      if (!isDark(x, y)) {
        x++
        continue
      }
      const start = x
      while (x < width && isDark(x, y)) x++
      marks.push(rectangle(left + start * scale, top + y * scale, (x - start) * scale, scale))
      if (marks.length > 800) throw new Error('Слишком длинный ' + title)
    }
  }
  return marks
}

export function printCode(format, content) {
  if (typeof content !== 'string' || !content.trim()) throw new Error('Введите код')
  if (content.length > 180) throw new Error('Слишком длинный код')
  if (!formats.includes(format)) throw new Error('Неизвестный формат')
  if (format === 'QR') return []
  if (format === 'DATAMATRIX') {
    const symbol = encodeMatrix(content)
    return matrixMarks(symbol, (x, y) => symbol.matrix[y][x], 'Data Matrix')
  }
  if (format === 'AZTEC') {
    const symbol = encodeAztec(content)
    return matrixMarks(symbol, (x, y) => symbol.get(x, y), 'Aztec')
  }
  if (format === 'PDF417') {
    const { width, height, rects } = pdfRectangles(content)
    const scale = Math.floor(Math.min(390 / width, 460 / height))
    if (scale < 1 || rects.length > 800) throw new Error('Слишком длинный PDF417')
    const left = Math.floor((432 - width * scale) / 2)
    const top = Math.floor((514 - height * scale) / 2)
    return rects.map(([x, y, w, h]) => rectangle(left + x * scale, top + y * scale, w * scale, h * scale))
  }

  let bits
  try {
    bits = linearBits(format, content)
  } catch (error) {
    throw new Error('Неверный код или контрольная цифра для ' + format)
  }
  const screenHeight = 514
  const screenInset = 13
  const quietModules = format === 'EAN13' ? 11 : 10
  // The bars are rotated, so the quiet zones run along the screen height.
  const scale = Math.min(
    (screenHeight - 2 * screenInset) / bits.length,
    screenHeight / (bits.length + 2 * quietModules)
  )
  if (scale < 1 || bits.length < 10) throw new Error('Штрихкод не помещается на экране')
  const top = (screenHeight - bits.length * scale) / 2
  const bars = []
  const runs = /1+/g
  let run
  while ((run = runs.exec(bits)) !== null) {
    const start = Math.round(top + run.index * scale)
    const end = Math.round(top + (run.index + run[0].length) * scale)
    bars.push(rectangle(20, start, 392, end - start))
  }
  return bars
}
