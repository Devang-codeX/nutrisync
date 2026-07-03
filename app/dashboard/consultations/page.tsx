'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CatalogGrid from '@/components/shared/CatalogGrid';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { Star, Calendar } from 'lucide-react';

export default function ConsultationsPage() {
  const router = useRouter();
  const [nutritionists, setNutritionists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNutritionists();
  }, [filter]);

  const fetchNutritionists = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/consultations/nutritionists?specialization=${filter}`);
      const data = await response.json();
      setNutritionists(data.nutritionists || []);
    } catch (error) {
      console.error('Error fetching nutritionists:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Weight Management', value: 'Weight Management' },
    { label: 'Diabetes', value: 'Diabetes' },
    { label: 'Sports Nutrition', value: 'Sports Nutrition' },
    { label: 'Digestive Health', value: 'Digestive Health' },
    { label: 'General Wellness', value: 'General Wellness' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Nutritionist Consultations</h1>
        <p className="text-gray-600 mt-1">Book 1-on-1 sessions with certified nutritionists</p>
      </div>

      <CatalogGrid
        items={nutritionists}
        renderItem={(nutritionist) => (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <Avatar
                  src={nutritionist.avatar_url}
                  initials={nutritionist.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                  size="lg"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{nutritionist.name}</h3>
                  <p className="text-sm text-gray-600">{nutritionist.credentials}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{nutritionist.rating || '4.8'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {nutritionist.specializations?.map((spec: string) => (
                  <Badge key={spec} variant="blue" size="sm">
                    {spec}
                  </Badge>
                ))}
              </div>

              <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                {nutritionist.bio || 'Certified nutritionist specializing in personalized wellness plans.'}
              </p>

              <Button
                variant="primary"
                onClick={() => router.push(`/dashboard/consultations/${nutritionist.id}`)}
                className="w-full"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Book Session
              </Button>
            </div>
          </div>
        )}
        searchPlaceholder="Search nutritionists..."
        filterOptions={filterOptions}
        onFilterChange={setFilter}
        emptyMessage="No nutritionists found matching your criteria"
      />
    </div>
  );
}
