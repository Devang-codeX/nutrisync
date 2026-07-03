'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CatalogGrid from '@/components/shared/CatalogGrid';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { FlaskConical, Calendar } from 'lucide-react';

export default function DiagnosticsPage() {
  const router = useRouter();
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTests();
  }, [filter]);

  const fetchTests = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/diagnostics/tests?category=${filter}`);
      const data = await response.json();
      setTests(data.tests || []);
    } catch (error) {
      console.error('Error fetching tests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Blood Tests', value: 'Blood Tests' },
    { label: 'Metabolic', value: 'Metabolic' },
    { label: 'Cardiac', value: 'Cardiac' },
    { label: 'Hormonal', value: 'Hormonal' },
    { label: 'Full Body', value: 'Full Body' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Diagnostic Tests</h1>
        <p className="text-gray-600 mt-1">Book health tests with partner labs or home collection</p>
      </div>

      <CatalogGrid
        items={tests}
        renderItem={(test) => (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <Badge variant="blue">{test.category}</Badge>
                <span className="font-semibold text-nutrisync-green-600">₹{test.price}</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{test.name}</h3>
              <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                {test.preparation || 'No special preparation required'}
              </p>
              <Button
                variant="primary"
                onClick={() => router.push(`/dashboard/diagnostics/${test.id}`)}
                className="w-full"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Book Test
              </Button>
            </div>
          </div>
        )}
        searchPlaceholder="Search tests..."
        filterOptions={filterOptions}
        onFilterChange={setFilter}
        emptyMessage="No tests found matching your criteria"
      />
    </div>
  );
}
