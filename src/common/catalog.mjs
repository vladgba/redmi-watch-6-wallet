export const formatGroups = [
  { title: '2D', formats: ['QR', 'DATAMATRIX', 'PDF417', 'AZTEC'] },
  { title: 'EAN/UPC', formats: ['EAN13', 'EAN8', 'EAN5', 'UPC'] },
  { title: 'CODE', formats: ['CODE128', 'CODE39', 'CODE93'] },
  { title: 'ITF', formats: ['ITF14', 'INT2OF5'] },
  { title: 'Прочие', formats: ['CODABAR', 'MSI'] }
]

export const formats = formatGroups.reduce((all, group) => all.concat(group.formats), [])

export const formatLabels = { DATAMATRIX: 'Data Matrix', AZTEC: 'Aztec' }
