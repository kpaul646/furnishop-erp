import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToPDF(title: string, columns: any[], data: any[]) {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(18);
  doc.setTextColor(37, 99, 235);
  doc.text(title, 14, 20);
  
  // Add date
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Generated: ' + new Date().toLocaleString(), 14, 28);
  
  // Add table
  autoTable(doc, {
    startY: 35,
    head: [columns.map((col: any) => col.label)],
    body: data.map((row: any) => 
      columns.map((col: any) => {
        if (col.render && typeof col.render === 'function') {
          // Can't render JSX in PDF, so just use the raw value
          return row[col.key] || '';
        }
        return row[col.key] || '';
      })
    ),
    styles: {
      fontSize: 8,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });
  
  doc.save(title.toLowerCase().replace(/ /g, '-') + '.pdf');
}
