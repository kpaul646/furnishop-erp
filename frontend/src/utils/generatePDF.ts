import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function generatePDFReport(data: any) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Header
  doc.setFillColor(180, 83, 9);
  doc.rect(0, 0, pageWidth, 45, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('FurniShop', 20, 25);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Sales Report', 20, 35);

  // Date
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.text('Generated: ' + new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), 20, 52);

  // Today Summary
  let yPos = 62;
  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text("Today's Summary", 20, yPos);
  yPos += 10;

  const todayData = [
    ['Revenue', 'KES ' + (data?.todaySummary?.revenue || 0).toLocaleString()],
    ['Orders', String(data?.todaySummary?.orders || 0)],
    ['Customers', String(data?.todaySummary?.customers || 0)],
  ];

  autoTable(doc, {
    startY: yPos,
    body: todayData,
    theme: 'plain',
    columnStyles: { 0: { fontStyle: 'bold' } },
    margin: { left: 20 },
  });

  yPos = (doc as any).lastAutoTable.finalY + 10;

  // Sales Table
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Sales Breakdown', 20, yPos);
  yPos += 10;

  const salesData = (data?.sales || []).map((row: any) => [
    row.date_trunc?.toString().slice(0, 10) || '',
    String(row.total_orders),
    'KES ' + parseFloat(row.revenue).toLocaleString(),
    'KES ' + parseFloat(row.collected).toLocaleString(),
    'KES ' + parseFloat(row.pending).toLocaleString(),
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [['Period', 'Orders', 'Revenue', 'Collected', 'Pending']],
    body: salesData,
    theme: 'grid',
    headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold' },
    margin: { left: 20, right: 20 },
  });

  // Footer
  const pages = doc.internal.pages.length;
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('FurniShop - Confidential Report | Page ' + i + ' of ' + pages, 20, doc.internal.pageSize.height - 10);
  }

  doc.save('FurniShop-Report-' + new Date().toISOString().split('T')[0] + '.pdf');
}
