import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../services/api';

async function fetchOrgDetails() {
  try {
    const res = await api.get('/organization');
    return res.data.data || {};
  } catch { return {}; }
}

export async function generateReceipt(orderId: string) {
  try {
    const org = await fetchOrgDetails();
    const res = await api.get('/invoices/' + orderId);
    const data = res.data.data;
    if (!data) return false;

    const { invoice, order, items, taxInfo, subtotal, discount, taxAmount, total } = data;
    const isPaid = order.payment_status === 'paid';
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header
    doc.setFillColor(180, 83, 9);
    doc.rect(0, 0, pageWidth, 58, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(org.name || 'FurniShop', 20, 25);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(org.phone || '0728358134', 20, 33);
    doc.text(org.email || 'pauln7077@gmail.com', 20, 39);
    doc.text(org.address || 'Nairobi, Kenya', 20, 45);
    doc.text('Till: ' + (org.till_number || '9943721') + ' | Paybill: ' + (org.paybill_number || '247247'), 20, 51);

    // Receipt Type
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(isPaid ? 'OFFICIAL RECEIPT' : 'SALE RECEIPT', pageWidth - 15, 25, { align: 'right' });
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Receipt #: ' + (invoice?.invoice_number || 'N/A'), pageWidth - 15, 33, { align: 'right' });
    doc.text('Order #: ' + order.order_number, pageWidth - 15, 39, { align: 'right' });
    doc.text('Date: ' + new Date(order.created_at).toLocaleString('en-KE'), pageWidth - 15, 45, { align: 'right' });

    // Items
    let yPos = 70;
    const tableItems = (items || []).map((item: any) => [
      item.product_name || 'Item', String(item.quantity || 1),
      'KES ' + parseFloat(item.unit_price || 0).toLocaleString(),
      'KES ' + parseFloat(item.total_price || 0).toLocaleString(),
    ]);

    autoTable(doc, { startY: yPos, head: [['Item', 'Qty', 'Unit Price', 'Total']], body: tableItems, theme: 'grid', headStyles: { fillColor: [180, 83, 9], textColor: 255 }, margin: { left: 15, right: 15 } });
    yPos = (doc as any).lastAutoTable.finalY + 8;

    // Totals
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    const rightCol = pageWidth - 15; const leftCol = rightCol - 60;
    doc.text('Subtotal:', leftCol, yPos); doc.text('KES ' + subtotal.toLocaleString(), rightCol, yPos, { align: 'right' }); yPos += 6;
    doc.text(taxInfo?.name + ' (' + taxInfo?.rate + '%):', leftCol, yPos); doc.text('KES ' + taxAmount.toLocaleString(), rightCol, yPos, { align: 'right' }); yPos += 10;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(14);
    doc.text('TOTAL:', leftCol, yPos); doc.setTextColor(180, 83, 9); doc.text('KES ' + total.toLocaleString(), rightCol, yPos, { align: 'right' });

    // Payment
    yPos += 12;
    doc.setTextColor(60, 60, 60); doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text('Payment: ' + (order.payment_method || 'N/A').toUpperCase(), 15, yPos);
    doc.text('Status: ' + (order.payment_status || 'N/A').toUpperCase(), 15, yPos + 6);

    // Bank Details
    if (org.bank_name) {
      yPos += 16;
      doc.setFontSize(8);
      doc.text('Bank: ' + org.bank_name + ' | Acc: ' + (org.bank_account || 'N/A'), 15, yPos);
    }

    // Footer
    doc.setFontSize(7); doc.setTextColor(150, 150, 150);
    doc.text('Thank you for your business!', pageWidth / 2, 285, { align: 'center' });
    doc.text((org.name || 'FurniShop') + ' | ' + (org.phone || '0728358134'), pageWidth / 2, 290, { align: 'center' });

    if (!isPaid) {
      doc.setFontSize(45); doc.setTextColor(255, 225, 225); doc.setFont('helvetica', 'bold');
      doc.text('PROFORMA', pageWidth / 2, 150, { align: 'center', angle: 30 });
    }

    doc.save('Receipt-' + (invoice?.invoice_number || order.order_number) + '.pdf');
    return true;
  } catch (error) { console.error('Receipt failed:', error); return false; }
}

export function generateSimpleReceipt(order: any) {
  const doc = new jsPDF(); const pageWidth = doc.internal.pageSize.width;
  doc.setFillColor(180, 83, 9); doc.rect(0, 0, pageWidth, 50, 'F');
  doc.setTextColor(255, 255, 255); doc.setFontSize(20); doc.text('FurniShop', 20, 25);
  doc.setFontSize(9); doc.text('0728358134 | pauln7077@gmail.com', 20, 33);
  doc.setTextColor(60, 60, 60); doc.setFontSize(12);
  doc.text('Order #: ' + order.order_number, 20, 60);
  doc.text('Total: KES ' + parseFloat(order.total || 0).toLocaleString(), 20, 72);
  doc.save('Receipt-' + order.order_number + '.pdf');
}
