import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function generatePDFReport(data) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  let yPos = 20;

  // Header
  doc.setFillColor(180, 83, 9);
  doc.rect(0, 0, pageWidth, 45, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('FurniShop', 20, 25);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Sales Analytics Report', 20, 35);
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(10);
  doc.text('Generated: ' + new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), 20, 50);
  yPos = 60;

  // Summary
  doc.setFillColor(245, 158, 11, 0.1);
  doc.roundedRect(15, yPos, pageWidth - 30, 35, 5, 5, 'F');
  doc.setTextColor(180, 83, 9);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Executive Summary', 20, yPos + 12);
  doc.setTextColor(80, 80, 80);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Total Revenue: KES ' + (data.summary?.totalRevenue || 0).toLocaleString() + '  |  Total Orders: ' + (data.summary?.totalOrders || 0) + '  |  Avg Order: KES ' + (data.summary?.avgOrderValue || 0).toLocaleString(), 20, yPos + 25);
  yPos += 45;

  // Monthly
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(60, 60, 60);
  doc.text('Monthly Performance', 20, yPos);
  yPos += 10;
  autoTable(doc, {
    startY: yPos,
    head: [['Metric', 'Value']],
    body: [
      ['This Month Revenue', 'KES ' + (data.thisMonthRevenue || 0).toLocaleString()],
      ['Last Month Revenue', 'KES ' + (data.lastMonthRevenue || 0).toLocaleString()],
      ['Growth', (data.growth || 0) + '%'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [255, 251, 235] },
    margin: { left: 20, right: 20 },
  });
  yPos = doc.lastAutoTable.finalY + 15;

  // Categories
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(60, 60, 60);
  doc.text('Sales by Category', 20, yPos);
  yPos += 10;
  autoTable(doc, {
    startY: yPos,
    head: [['Category', 'Items Sold', 'Revenue']],
    body: (data.salesByCategory || []).map(c => [c.name, c.items_sold + ' units', 'KES ' + (c.revenue || 0).toLocaleString()]),
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    margin: { left: 20, right: 20 },
  });
  yPos = doc.lastAutoTable.finalY + 15;

  // Top Products
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(60, 60, 60);
  doc.text('Top Selling Products', 20, yPos);
  yPos += 10;
  autoTable(doc, {
    startY: yPos,
    head: [['Product', 'Units Sold', 'Revenue']],
    body: (data.topProducts || []).map(p => [p.name, p.total_sold + ' units', 'KES ' + (p.revenue || 0).toLocaleString()]),
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [236, 253, 245] },
    margin: { left: 20, right: 20 },
  });
  yPos = doc.lastAutoTable.finalY + 15;

  // Stores
  if (data.salesByStore?.length > 0) {
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 60);
    doc.text('Store Performance', 20, yPos);
    yPos += 10;
    autoTable(doc, {
      startY: yPos,
      head: [['Store', 'Orders', 'Revenue']],
      body: data.salesByStore.map(s => [s.name, s.orders + ' orders', 'KES ' + (s.revenue || 0).toLocaleString()]),
      theme: 'grid',
      headStyles: { fillColor: [139, 92, 246], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [237, 233, 254] },
      margin: { left: 20, right: 20 },
    });
    yPos = doc.lastAutoTable.finalY + 15;
  }

  // Footer
  const totalPages = doc.internal.pages.length;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('FurniShop - Confidential Analytics Report', 20, doc.internal.pageSize.height - 15);
    doc.text('Page ' + i + ' of ' + totalPages, doc.internal.pageSize.width - 40, doc.internal.pageSize.height - 15);
  }

  doc.save('FurniShop-Analytics-Report-' + new Date().toISOString().split('T')[0] + '.pdf');
}
