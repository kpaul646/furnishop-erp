import { X, CheckCircle, Clock, Truck, Package } from 'lucide-react';

const steps = [
  { key: 'pending', label: 'Order Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'dispatched', label: 'Dispatched', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
];

export default function OrderDetailModal({ order, onClose }: { order: any; onClose: () => void }) {
  const currentStep = steps.findIndex(s => s.key === order.status);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">{order.order_number}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>
        <div className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Order Timeline</h3>
          <div className="space-y-3">
            {steps.map((step, i) => {
              const Icon = step.icon;
              const isDone = i <= currentStep;
              return (
                <div key={step.key} className="flex items-center gap-4">
                  <div className={'w-10 h-10 rounded-full flex items-center justify-center ' + (isDone ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-400')}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className={'font-bold ' + (isDone ? 'text-gray-800' : 'text-gray-400')}>{step.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between py-2"><span className="text-gray-500">Total</span><span className="font-bold text-amber-700 text-lg">KES {parseFloat(order.total).toLocaleString()}</span></div>
            <div className="flex justify-between py-2"><span className="text-gray-500">Payment</span><span>{order.payment_status}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
