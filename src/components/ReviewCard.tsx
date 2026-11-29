import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MoreHorizontal, Play, ThumbsUp, User, Video } from 'lucide-react';
import { Review, ReviewMedia } from '../types';
import { StarRating } from './StarRating';

interface ReviewCardProps {
  review: Review;
  liked: boolean;
  onToggleLike: (id: string) => void;
  onOpenMedia: (media: ReviewMedia[], index: number, author: string) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  review,
  liked,
  onToggleLike,
  onOpenMedia,
}) => {
  const [replyOpen, setReplyOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const count = review.helpfulCount + (liked ? 1 : 0);

  return (
    <div className="bg-white px-4 py-4 border-b border-[#EFEFEF]">
      {/* Author Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          {review.avatar ? (
            <img
              src={review.avatar}
              alt={review.author}
              className="w-7 h-7 rounded-full object-cover shrink-0 bg-[#E5E7EB]"
              referrerPolicy="no-referrer"
            />
          ) : review.initial ? (
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0"
              style={{ backgroundColor: review.avatarColor || '#78909C' }}
            >
              {review.initial}
            </div>
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#DCE0E5] flex items-center justify-center text-white shrink-0">
              <User className="w-4 h-4 fill-white text-white" />
            </div>
          )}

          <div className="min-w-0">
            <div className="text-[13px] text-[#222222] font-normal truncate leading-tight">
              {review.author}
            </div>
            <div className="mt-1">
              <StarRating rating={review.rating} size={13} />
            </div>
          </div>
        </div>

        {/* Helpful + More */}
        <div className="flex items-center gap-3 shrink-0 pt-0.5">
          <button
            type="button"
            onClick={() => onToggleLike(review.id)}
            className={`inline-flex items-center gap-1 text-[12px] transition-colors cursor-pointer ${
              liked ? 'text-[#EE4D2D] font-medium' : 'text-[#999999] hover:text-[#666666]'
            }`}
            aria-label="Marcar avaliação como útil"
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-[#EE4D2D]' : 'fill-[#CCCCCC] text-[#CCCCCC]'}`} />
            {count > 0 && (
              <span className="tabular-nums">Útil ({count})</span>
            )}
          </button>
          <MoreHorizontal className="w-4 h-4 text-[#AAAAAA]" />
        </div>
      </div>

      {/* Content indented to align under author name */}
      <div className="pl-[38px] mt-2">
        <div className="text-[12px] text-[#888888] leading-snug">
          Variação: {review.variation}
        </div>

        {/* Structured attribute fields */}
        {review.fields && review.fields.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {review.fields.map((field, idx) => (
              <div key={idx} className="text-[13px] leading-[1.45] text-[#222222]">
                <span className="text-[#888888]">{field.label}: </span>
                <span>{field.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Free text comment */}
        {review.comment && (
          <div className="mt-2 text-[13px] leading-[1.45] text-[#222222] whitespace-pre-line">
            {!expanded && review.comment.length > 130 ? (
              <>
                {review.comment.slice(0, 125)}...
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="text-[#888888] ml-1 hover:text-[#EE4D2D] cursor-pointer"
                >
                  Saiba Mais
                </button>
              </>
            ) : (
              review.comment
            )}
          </div>
        )}

        {/* Media Grid */}
        {review.media.length > 0 && (
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 max-w-[296px]">
            {review.media.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onOpenMedia(review.media, idx, review.author)}
                className="relative aspect-square bg-[#F5F5F5] overflow-hidden rounded-[2px] group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#EE4D2D]"
              >
                <img
                  src={item.url}
                  alt={`Foto da avaliação de ${review.author}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
                {item.type === 'video' && (
                  <>
                    <div className="absolute inset-0 bg-black/15 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-black/45 border border-white/80 flex items-center justify-center">
                        <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 bg-black/55 px-1.5 py-0.5 flex items-center justify-between text-white text-[10px] tabular-nums">
                      <Video className="w-3 h-3" />
                      <span>{item.duration || '0:12'}</span>
                    </div>
                  </>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Date & Seller Reply toggle */}
        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#999999] tabular-nums">
          <span>{review.date}</span>
          {review.sellerReply && (
            <button
              type="button"
              onClick={() => setReplyOpen((prev) => !prev)}
              className="inline-flex items-center gap-0.5 text-[#888888] hover:text-[#EE4D2D] cursor-pointer"
            >
              <span>Resposta do Revendedor</span>
              {replyOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Collapsible Seller Reply */}
        {review.sellerReply && replyOpen && (
          <div className="mt-2 bg-[#F7F7F7] rounded px-3 py-2.5 text-[12px] text-[#555555] leading-relaxed">
            <div className="font-medium text-[#222222] mb-0.5">Resposta da Loja:</div>
            {review.sellerReply}
          </div>
        )}
      </div>
    </div>
  );
};
