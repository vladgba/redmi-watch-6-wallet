export const samples = [
  ['QR', 'https://example.com/'], ['PDF417', 'PDF417 DEMO'],
  ['CODE128', 'CODE128-12345'], ['CODE39', 'TEST-39'],
  ['EAN13', '5901234123457'], ['EAN8', '96385074'], ['EAN5', '12345'],
  ['UPC', '036000291452'], ['ITF14', '10012345000017'],
  ['INT2OF5', '12345678'], ['CODABAR', 'A123456B'],
  ['DATAMATRIX', 'Data Matrix · Тест', 'Data Matrix'], ['CODE93', 'CODE93-123'], ['MSI', '123456789'], ['AZTEC', 'AZTEC-12345', 'Aztec']
].map(([format, content, title = format]) => ({ title, format, content }))
