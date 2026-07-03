'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Package, Star, ChevronRight, Lock } from 'lucide-react';

export default function KitDetailPage() {
  const router = useRouter();
  const params = useParams();
  const kitId = params.kitId as string;
  
  const [kit, setKit] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [userTier, setUserTier] = useState('essential');
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    fetchKitDetails();
  }, [kitId]);

  const fetchKitDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/kits/catalog`);
      const data = await response.json();
      const foundKit = data.kits?.find((k: any) => k.id === kitId);
      setKit(foundKit || null);
      setUserTier(data.userTier || 'essential');

      // Fetch reviews for this kit
      if (foundKit) {
        const reviewsResponse = await fetch(`/api/kits/reviews?kitId=${kitId}`);
        const reviewsData = await reviewsResponse.json();
        setReviews(reviewsData.reviews || []);
      }
    } catch (error) {
      console.error('Error fetching kit details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = async () => {
    try {
      setOrdering(true);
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
    } finally {
      setOrdering(false);
    }
  };

  const isKitLocked = () => {
    if (!kit?.tier_eligibility || kit.tier_eligibility.length === 0) return false;
    const tierOrder = ['essential', 'personalized', 'executive'];
    const userTierIndex = tierOrder.indexOf(userTier);
    const minRequiredIndex = Math.min(...kit.tier_eligibility.map((t: string) => tierOrder.indexOf(t)));
    return userTierIndex < minRequiredIndex;
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 'No ratings';

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!kit) {
    return <div className="p-8 text-center">Kit not found</div>;
  }

  const locked = isKitLocked();

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => router.back()}>
        ← Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Image and Contents */}
        <div className="space-y-6">
          <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
            {kit.image_url ? (
              <img
                src={kit.image_url}
                alt={kit.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-16 h-16 text-gray-400" />
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Kit Contents</h3>
            {kit.contents ? (
              <ul className="space-y-2">
                {Array.isArray(kit.contents) ? (
                  kit.contents.map((item: any, index: number) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                      <ChevronRight className="w-4 h-4 text-nutrisync-green-600" />
                      {typeof item === 'string' ? item : item.name || JSON.stringify(item)}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-gray-700">{JSON.stringify(kit.contents)}</li>
                )}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Contents not specified</p>
            )}
          </div>
        </div>

        {/* Right: Details and Reviews */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="green">{kit.category}</Badge>
              {locked && (
                <Badge variant="orange">
                  <Lock className="w-3 h-3 mr-1" />
                  Upgrade Required
                </Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{kit.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{avgRating}</span>
              </div>
              <span className="text-gray-500">({reviews.length} reviews)</span>
            </div>
            <p className="text-gray-600">{kit.description}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-2">Benefits</h3>
            <p className="text-sm text-gray-600">
              This kit is designed to support your wellness journey with carefully selected products.
            </p>
          </div>

          <Button
            variant="primary"
            onClick={handleOrder}
            disabled={locked || ordering}
            loading={ordering}
            className="w-full"
            size="lg"
          >
            {locked ? 'Upgrade Required' : 'Select This Kit'}
          </Button>

          {/* Reviews */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Reviews</h3>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-700">{review.review_text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No reviews yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
