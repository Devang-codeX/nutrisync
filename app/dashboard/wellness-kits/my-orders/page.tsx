'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import StatusTimeline, { createOrderSteps } from '@/components/shared/StatusTimeline';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Package, ExternalLink } from 'lucide-react';

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/kits/orders');
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-600 mt-1">Track your wellness kit deliveries</p>
      </div>

      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Kit Image */}
                <div className="w-full md:w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  {order.wellness_kits?.image_url ? (
                    <img
                      src={order.wellness_kits.image_url}
                      alt={order.wellness_kits.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Order Details */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {order.wellness_kits?.name || 'Wellness Kit'}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Ordered on {formatDate(order.ordered_at)}
                      </p>
                    </div>
                    <Badge variant="green">{order.status}</Badge>
                  </div>

                  {/* Status Timeline */}
                  <StatusTimeline
                    type="order"
                    steps={createOrderSteps(order.status, {
                      ordered: order.ordered_at,
                      packed: order.packed_at,
                      shipped: order.shipped_at,
                      delivered: order.delivered_at,
                    })}
                  />

                  {/* Tracking Link */}
                  {order.status === 'shipped' && order.tracking_number && (
                    <div className="flex items-center gap-2">
                      <a
                        href="#"
                        className="text-nutrisync-green-600 hover:text-nutrisync-green-700 text-sm flex items-center gap-1"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Track Package
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-600 mb-6">
            Browse our wellness kits and select one to get started.
          </p>
          <Button
            variant="primary"
            onClick={() => router.push('/dashboard/wellness-kits')}
          >
            Browse Kits
          </Button>
        </div>
      )}
    </div>
  );
}
