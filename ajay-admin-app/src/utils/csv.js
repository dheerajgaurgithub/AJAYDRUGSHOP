export const downloadCSV = (filename, rows) => {
  if (!rows?.length) return
  const headers = Object.keys(rows[0])
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const csv = [headers.join(','), ...rows.map((row) => headers.map((key) => escape(row[key])).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const printElement = (elementId = 'print-area') => {
  const printWindow = window.open('', '_blank', 'width=900,height=700')
  if (!printWindow) return
  const node = document.getElementById(elementId)
  printWindow.document.write(`<!doctype html><html><head><title>Print</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}.right{text-align:right}.muted{color:#666}</style></head><body>${node ? node.innerHTML : ''}<script>window.onload=()=>window.print()</script></body></html>`)
  printWindow.document.close()
}
