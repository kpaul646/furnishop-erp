// Export utility functions

export function exportToCSV(title: string, columns: any[], data: any[]) {
  try {
    const headers = columns.map((col: any) => col.label).join(',');
    const rows = data.map((row: any) => 
      columns.map((col: any) => {
        let value = row[col.key];
        
        if (col.render && typeof col.render === 'function') {
          value = row[col.key];
        }
        
        if (value === null || value === undefined) {
          value = '';
        } else if (typeof value === 'string') {
          value = value.replace(/"/g, '""');
          if (value.includes(',') || value.includes('"') || value.includes('\n')) {
            value = '"' + value + '"';
          }
        } else if (value instanceof Date) {
          value = value.toISOString();
        }
        
        return value;
      }).join(',')
    ).join('\n');
    
    const csv = headers + '\n' + rows;
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('CSV Export error:', error);
    return false;
  }
}

export function exportToJSON(title: string, data: any[]) {
  try {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error('JSON Export error:', error);
    return false;
  }
}

export function exportToExcel(title: string, columns: any[], data: any[]) {
  try {
    const headers = columns.map((col: any) => '<th>' + col.label + '</th>').join('');
    const rows = data.map((row: any) => 
      '<tr>' + columns.map((col: any) => {
        let value = row[col.key] || '';
        return '<td>' + value + '</td>';
      }).join('') + '</tr>'
    ).join('');
    
    const html = '<table><thead><tr>' + headers + '</tr></thead><tbody>' + rows + '</tbody></table>';
    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '.xls');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error('Excel Export error:', error);
    return false;
  }
}

export function exportToPDF(title: string, columns: any[], data: any[]) {
  try {
    // Simple PDF export using print window
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      console.error('Popup blocked');
      return false;
    }
    
    printWindow.document.write('<html><head><title>' + title + '</title>');
    printWindow.document.write('<style>');
    printWindow.document.write('body { font-family: Arial, sans-serif; padding: 20px; }');
    printWindow.document.write('h1 { color: #2563EB; font-size: 24px; }');
    printWindow.document.write('table { width: 100%; border-collapse: collapse; margin-top: 20px; }');
    printWindow.document.write('th { background: #F3F4F6; padding: 10px; text-align: left; font-size: 12px; text-transform: uppercase; }');
    printWindow.document.write('td { padding: 10px; border-bottom: 1px solid #E5E7EB; font-size: 12px; }');
    printWindow.document.write('</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h1>' + title + '</h1>');
    printWindow.document.write('<p>Generated: ' + new Date().toLocaleString() + '</p>');
    printWindow.document.write('<table>');
    printWindow.document.write('<thead><tr>');
    columns.forEach((col: any) => {
      printWindow.document.write('<th>' + col.label + '</th>');
    });
    printWindow.document.write('</tr></thead>');
    printWindow.document.write('<tbody>');
    data.forEach((row: any) => {
      printWindow.document.write('<tr>');
      columns.forEach((col: any) => {
        printWindow.document.write('<td>' + (row[col.key] || '') + '</td>');
      });
      printWindow.document.write('</tr>');
    });
    printWindow.document.write('</tbody></table>');
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    setTimeout(() => {
      printWindow.print();
    }, 500);
    
    return true;
  } catch (error) {
    console.error('PDF Export error:', error);
    return false;
  }
}

export function printTable(title: string, columns: any[], data: any[]) {
  return exportToPDF(title, columns, data);
}
