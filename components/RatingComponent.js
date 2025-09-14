import React, { useState } from 'react';
import { Star } from 'lucide-react';

const RatingComponent = ({ storeId, currentRating, onRatingSubmit }) => {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRatingClick = async (rating) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      await onRatingSubmit(storeId, rating);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayRating = hoveredRating || currentRating || 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => handleRatingClick(rating)}
            onMouseEnter={() => setHoveredRating(rating)}
            onMouseLeave={() => setHoveredRating(0)}
            disabled={isSubmitting}
            className={`rating-star ${
              rating <= displayRating ? 'active' : 'inactive'
            } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
          >
            <Star className="w-5 h-5" />
          </button>
        ))}
      </div>
      
      <div className="text-sm text-gray-600">
        {currentRating ? (
          <span>Your rating: {currentRating}/5</span>
        ) : (
          <span>Click to rate this store</span>
        )}
      </div>
      
      {isSubmitting && (
        <div className="text-xs text-gray-500">Submitting...</div>
      )}
    </div>
  );
};

export default RatingComponent;
