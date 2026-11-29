import React from 'react';

interface StarRatingProps {
  rating: number;
  size?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({ rating, size = 14 }) => {
  return (
    <div className="inline-flex items-center gap-[2px]" aria-label={`Avaliação ${rating} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rating >= star;
        const partial = !filled && rating > star - 1;
        return (
          <svg
            key={star}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            className="shrink-0"
          >
            {partial ? (
              <>
                <defs>
                  <linearGradient id={`half-${star}-${size}`}>
                    <stop offset="75%" stopColor="#FFAD28" />
                    <stop offset="75%" stopColor="#FFFFFF" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"
                  fill={`url(#half-${star}-${size})`}
                  stroke="#FFAD28"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              <path
                d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"
                fill={filled ? '#FFAD28' : 'none'}
                stroke="#FFAD28"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            )}
          </svg>
        );
      })}
    </div>
  );
};
