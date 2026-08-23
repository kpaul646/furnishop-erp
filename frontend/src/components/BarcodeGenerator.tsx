import { useState } from 'react';
import { X, Printer, Barcode as BarcodeIcon, QrCode } from 'lucide-react';

export default function BarcodeGenerator({ product, onClose }: any) {
  const [type, setType] = useState('barcode');

  const barcodeValue = product?.sku || product?.id || '000000';
  
  // Generate a simple visual barcode using CSS
  const generateBarcode = (value: string) => {
    const bars = [];
    const chars = value.split('');
    for (let i = 0; i < chars.length; i++) {
      const code = chars[i].charCodeAt(0);
      for (let j = 0; j < 8; j++) {
        if (code & (1 << j)) {
          bars.push(
            <div key={i + '-' + j} className="w-1 h-20 bg-black" style={{ marginRight: '1px' }} />
          );
        } else {
          bars.push(
            <div key={i + '-' + j} className="w-1 h-20 bg-white" style={{ marginRight: '1px' }} />
          );
        }
      }
    }
    return bars;
  };

  // Generate a simple QR-like pattern
  const generateQRPattern = (value: string) => {
    const pattern = [];
    const size = 21;
    const hash = value.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const isDark = ((i * j + hash) % 3 === 0) || (i < 7 && j < 7) || (i < 7 && j > size - 8) || (i > size - 8 && j < 7);
        pattern.push(
          <div
            key={i + '-' + j}
            className={isDark ? 'bg-black' : 'bg-white'}
            style={{ width: '8px', height: '8px' }}
          />
        );
      }
    }
    return pattern;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=400,height=500');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Print Label</title></head><body style="text-align:center; font-family: Arial;">');
      printWindow.document.write('<h2>' + (product?.name || 'Product') + '</h2>');
      printWindow.document.write('<div style="margin: 20px;">');
      if (type === 'barcode') {
        printWindow.document.write('<div style="display: flex; justify-content: center;">');
        const bars = generateBarcode(barcodeValue);
        bars.forEach((bar: any) => {
          printWindow.document.write('<div style="width: 4px; height: 80px; display: inline-block; background: ' + (bar.props.className.includes('black') ? 'black' : 'white') + '; margin-right: 1px;"></div>');
        });
        printWindow.document.write('</div>');
      } else {
        printWindow.document.write('<div style="display: grid; grid-template-columns: repeat(21, 8px); width: 168px; margin: 0 auto; border: 2px solid black; padding: 4px;">');
        const cells = generateQRPattern(barcodeValue);
        cells.forEach((cell: any) => {
          printWindow.document.write('<div style="width: 8px; height: 8px; background: ' + (cell.props.className.includes('black') ? 'black' : 'white') + ';"></div>');
        });
        printWindow.document.write('</div>');
      }
      printWindow.document.write('</div>');
      printWindow.document.write('<p>SKU: ' + (product?.sku || barcodeValue) + '</p>');
      printWindow.document.write('<p>Price: KES ' + (product?.price || 0) + '</p>');
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            {type === 'barcode' ? <BarcodeIcon size={20} className="text-blue-600" /> : <QrCode size={20} className="text-blue-600" />}
            Generate Label
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Type Selector */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setType('barcode')}
            className={'flex-1 px-4 py-2 rounded-lg text-sm font-semibold transition ' + (type === 'barcode' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600')}
          >
            Barcode
          </button>
          <button
            onClick={() => setType('qrcode')}
            className={'flex-1 px-4 py-2 rounded-lg text-sm font-semibold transition ' + (type === 'qrcode' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600')}
          >
            QR Code
          </button>
        </div>

        {/* Preview */}
        <div className="flex items-center justify-center p-8 bg-white border-2 border-dashed border-slate-200 rounded-lg mb-6" style={{ minHeight: '200px' }}>
          {type === 'barcode' ? (
            <div className="flex items-end" style={{ height: '80px' }}>
              {generateBarcode(barcodeValue)}
            </div>
          ) : (
            <div className="grid" style={{ gridTemplateColumns: 'repeat(21, 8px)', gap: '0', border: '2px solid black', padding: '4px' }}>
              {generateQRPattern(barcodeValue)}
            </div>
          )}
        </div>

        {/* Product Info */}
        {product && (
          <div className="text-center mb-6">
            <p className="font-bold text-slate-800">{product.name}</p>
            <p className="text-sm text-slate-500">SKU: {product.sku || 'N/A'}</p>
            <p className="text-sm text-blue-600 font-semibold">KES {product.price}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={handlePrint} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-blue-600 transition">
            <Printer size={16} /> Print Label
          </button>
          <button onClick={onClose} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-200 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
