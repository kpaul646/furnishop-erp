import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { ShoppingCart, Package, Users, DollarSign, Clock } from 'lucide-react';

const activityIcons: any = { order_created: ShoppingCart, product_created: Package, user_registered: Users, payment_received: DollarSign };

export default function ActivityFeed() {
  const { data } = useQuery({
    queryKey: ['activity'],
    queryFn: async () => {
      // Use audit logs for activity
      const res = await api.get('/admin/users');
      return []; // Would use audit log endpoint
    },
    refetchInterval: 15000,
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-black text-gray-800 mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
              <Clock size={14} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-700">Activity feed ready for real data</p>
              <p className="text-xs text-gray-400">Just now</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
