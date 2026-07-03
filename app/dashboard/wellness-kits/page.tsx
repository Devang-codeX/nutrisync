'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CatalogGrid from '@/components/shared/CatalogGrid';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Lock, Package } from 'lucide-react';

export default function WellnessKitsPage() {
  const router = useRouter();
  const [kits, setKits] = useState<any[]>([]);
  const [userTier, setUserTier] = useState('essential');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchKits();
  }, [filter]);

  const fetchKits = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/kits/catalog?category=${filter}`);
      const data = await response.json();
      setKits(data.kits || []);
      setUserTier(data.userTier || 'essential');
    } catch (error) {
      console.error('Error fetching kits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectKit = async (kitId: string) => {
    try {
      const response = await fetch('/api/kits/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kitId }),
      });
      const data = await response.json();
      
      if (data.success) {
        router.push('/dashboard/wellness-kits/my-orders');
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error ordering kit:', error);
    }
  };

  const filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Stress Relief', value: 'Stress Relief' },
    { label: 'Immunity', value: 'Immunity' },
    { label: 'Fitness', value: 'Fitness' },
    { label: 'Sleep', value: 'Sleep' },
    { label: 'Nutrition', value: 'Nutrition' },
  ];

  const isKitLocked = (kit: any) => {
    if (!kit.tier_eligibility || kit.tier_eligibility.length === 0) return false;
    const tierOrder = ['essential', 'personalized', 'executive'];
    const userTierIndex = tierOrder.indexOf(userTier);
    const minRequiredIndex = Math.min(...kit.tier_eligibility.map((t: string) => tierOrder.indexOf(t)));
    return userTierIndex < minRequiredIndex;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Wellness Kits</h1>
        <p className="text-gray-600 mt-1">Curated wellness products delivered monthly</p>
      </div>

      <CatalogGrid
        items={kits}
        renderItem={(kit) => (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="aspect-video bg-gray-100 relative">
              {kit.image_url ? (
                <img
                  src={kit.image_url}
                  alt={kit.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-12 h-12 text-gray-400" />
                </div>
              )}
              {isKitLocked(kit) && (
                <div className="absolute top-2 right-2">
                  <Badge variant="orange" size="sm">
                    <Lock className="w-3 h-3 mr-1" />
                    Upgrade
                  </Badge>
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="green" size="sm">{kit.category}</Badge>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{kit.name}</h3>
              <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                {kit.description}
              </p>
              <Button
                variant="primary"
                onClick={() => handleSelectKit(kit.id)}
                disabled={isKitLocked(kit)}
                className="w-full"
              >
                {isKitLocked(kit) ? 'Upgrade Required' : 'Select Kit'}
              </Button>
            </div>
          </div>
        )}
        searchPlaceholder="Search kits..."
        filterOptions={filterOptions}
        onFilterChange={setFilter}
        emptyMessage="No kits found matching your criteria"
      />
    </div>
  );
}
