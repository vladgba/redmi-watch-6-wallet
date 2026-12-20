import { normalizeStoreContent } from './validate.mjs'

export function parseCards(text, acceptedFormats) {
  const values = JSON.parse(text)
  if (!Array.isArray(values)) throw new Error('В копии должен быть список карт')
  return values.map(card => {
    if (!card || typeof card.content !== 'string') throw new Error('В копии есть повреждённая карта')
    const format = acceptedFormats.find(value => value.toUpperCase() === String(card.format).toUpperCase())
    if (!format) throw new Error('В копии есть неизвестный формат')
    const title = typeof card.title === 'string' && card.title.trim() ? card.title : String(card.icon || format)
    const result = { title, content: card.content, format }
    if (typeof card.storeId === 'string' && card.storeId) result.storeId = card.storeId
    result.content = normalizeStoreContent(result)
    return result
  })
}

export function brightnessController(api) {
  let requested = false
  let snapshot
  let task = Promise.resolve()
  const call = (name, args) => new Promise(resolve => {
    const finish = value => {
      clearTimeout(timeout)
      resolve(value)
    }
    const timeout = setTimeout(() => finish(null), 1200)
    try {
      api[name]({ ...args, success: value => finish(value || true), fail: () => finish(null) })
    } catch (error) {
      finish(null)
    }
  })

  return function setBoost(value) {
    if (requested === value) return task
    requested = value
    task = task.then(async () => {
      if (requested && !snapshot) {
        const mode = await call('getMode')
        const level = await call('getValue')
        if (!requested || !mode || !level || !Number.isInteger(level.value) || ![0, 1].includes(mode.mode)) return
        if (mode.mode === 1 && !await call('setMode', { mode: 0 })) {
          await call('setMode', { mode: 1 })
          return
        }
        snapshot = { mode: mode.mode, value: level.value }
        if (requested) await call('setValue', { value: 255 })
      } else if (!requested && snapshot) {
        const saved = snapshot
        snapshot = null
        await call('setValue', { value: saved.value })
        if (saved.mode === 1) await call('setMode', { mode: 1 })
      }
    })
    return task
  }
}
