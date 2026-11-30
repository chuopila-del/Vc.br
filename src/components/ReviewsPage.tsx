import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { PRODUCT_INFO, REVIEWS } from '../data/productData';
import { Review, ReviewMedia } from '../types';
import { ReviewCard } from './ReviewCard';

interface ReviewsPageProps {
  initialTag?: string;
  dbReviews: Review[];
  onSubmitReview: (
    author: string,
    rating: number,
    variation: '60 Cápsulas' | '120 Cápsulas (Com desconto)',
    comment: string
  ) => Promise<void>;
  likedReviews: Record<string, boolean>;
  onToggleLike: (id: string) => void;
  onOpenMedia: (media: ReviewMedia[], index: number, author: string) => void;
  onBack: () => void;
}

export const ReviewsPage: React.FC<ReviewsPageProps> = ({
  initialTag = '',
  dbReviews,
  onSubmitReview,
  likedReviews,
  onToggleLike,
  onOpenMedia,
  onBack,
}) => {
  const [tab, setTab] = useState<'all' | 'media'>('all');
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [variationFilter, setVariationFilter] = useState<string>('all');
  const [activeTag, setActiveTag] = useState<string>(initialTag);
  const [openDropdown, setOpenDropdown] = useState<'star' | 'variation' | null>(null);
  const [showTags, setShowTags] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [newAuthor, setNewAuthor] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newVariation, setNewVariation] = useState<'60 Cápsulas' | '120 Cápsulas (Com desconto)'>(
    '60 Cápsulas'
  );
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const tagOptions = [
    { label: 'Resultados Rápidos', count: 1 },
    { label: 'Bom Custo-Benefício', count: 1 },
    { label: 'Boa Embalagem', count: 1 },
    { label: 'Bom Atendimento', count: 1 },
  ];

  const allReviews = useMemo(() => [...dbReviews, ...REVIEWS], [dbReviews]);

  const filteredReviews = useMemo(() => {
    return allReviews.filter((r) => {
      if (tab === 'media' && r.media.length === 0) return false;
      if (starFilter !== null && r.rating !== starFilter) return false;
      if (variationFilter === '60' && r.variation !== '60 Cápsulas') return false;
      if (variationFilter === '120' && r.variation !== '120 Cápsulas (Com desconto)') return false;
      if (activeTag && !r.tags.includes(activeTag)) return false;
      return true;
    });
  }, [allReviews, tab, starFilter, variationFilter, activeTag]);

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#EAEAEA] h-[50px] px-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center text-[#EE4D2D] cursor-pointer"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[18px] font-normal text-[#222222] flex-1 text-center">
          Avaliações
        </h1>
        <button
          type="button"
          onClick={() => setComposerOpen((p) => !p)}
          className="text-[12.5px] font-medium text-[#EE4D2D] shrink-0 cursor-pointer"
        >
          {composerOpen ? 'Fechar' : 'Avaliar'}
        </button>
      </header>

      {composerOpen && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (newComment.trim().length < 3 || submitting) return;
            setSubmitting(true);
            try {
              await onSubmitReview(
                newAuthor.trim() || 'Visitante',
                newRating,
                newVariation,
                newComment.trim()
              );
              setNewComment('');
              setNewAuthor('');
              setComposerOpen(false);
            } finally {
              setSubmitting(false);
            }
          }}
          className="bg-white p-3.5 border-b border-[#EAEAEA] space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#222222]">Sua avaliação</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setNewRating(s)}
                  className="cursor-pointer"
                  aria-label={`${s} estrelas`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      s <= newRating ? 'fill-[#FFAD28] text-[#FFAD28]' : 'text-[#DCDCDC]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <input
            type="text"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            maxLength={80}
            placeholder="Seu nome (opcional)"
            className="w-full border border-[#DCDCDC] rounded-[4px] px-2.5 py-2 text-[13px] focus:outline-none focus:border-[#EE4D2D]"
          />
          <div className="flex gap-2">
            {(['60 Cápsulas', '120 Cápsulas (Com desconto)'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setNewVariation(v)}
                className={`px-2.5 py-1 rounded text-[11.5px] border cursor-pointer ${
                  newVariation === v
                    ? 'border-[#EE4D2D] text-[#EE4D2D] bg-[#FFF5F2]'
                    : 'border-[#E0E0E0] text-[#555555]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            maxLength={600}
            placeholder="Conte sua experiência com o produto..."
            className="w-full border border-[#DCDCDC] rounded-[4px] p-2.5 text-[13px] focus:outline-none focus:border-[#EE4D2D]"
          />
          <button
            type="submit"
            disabled={newComment.trim().length < 3 || submitting}
            className="w-full h-[38px] bg-[#EE4D2D] disabled:bg-[#CCCCCC] text-white text-[13px] font-medium rounded-[4px] cursor-pointer"
          >
            {submitting ? 'Enviando...' : 'Publicar Avaliação'}
          </button>
        </form>
      )}

      {/* Filter Bar */}
      <div className="bg-white px-3 pt-3 pb-2 border-b border-[#EFEFEF] relative z-20">
        <div className="grid grid-cols-4 gap-1.5">
          {/* Tudo */}
          <button
            type="button"
            onClick={() => {
              setTab('all');
              setStarFilter(null);
              setVariationFilter('all');
              setActiveTag('');
              setOpenDropdown(null);
            }}
            className={`py-1.5 px-1 rounded-[3px] text-center border transition-colors cursor-pointer ${
              tab === 'all' && starFilter === null && variationFilter === 'all' && !activeTag
                ? 'border-[#EE4D2D] bg-[#FFF5F2] text-[#EE4D2D]'
                : 'border-transparent bg-[#F5F5F5] text-[#222222]'
            }`}
          >
            <div className="text-[12.5px] leading-tight">Tudo</div>
            <div className="text-[11px] opacity-80 tabular-nums">({PRODUCT_INFO.reviewCount})</div>
          </button>

          {/* Com Mídia */}
          <button
            type="button"
            onClick={() => {
              setTab((prev) => (prev === 'media' ? 'all' : 'media'));
              setOpenDropdown(null);
            }}
            className={`py-1.5 px-1 rounded-[3px] text-center border transition-colors cursor-pointer ${
              tab === 'media'
                ? 'border-[#EE4D2D] bg-[#FFF5F2] text-[#EE4D2D]'
                : 'border-transparent bg-[#F5F5F5] text-[#222222]'
            }`}
          >
            <div className="text-[12.5px] leading-tight whitespace-nowrap">Com Mídia</div>
            <div className="text-[11px] opacity-80 tabular-nums">
              ({PRODUCT_INFO.mediaReviewCount})
            </div>
          </button>

          {/* Estrela Dropdown Trigger */}
          <button
            type="button"
            onClick={() => setOpenDropdown((p) => (p === 'star' ? null : 'star'))}
            className={`py-1.5 px-1 rounded-[3px] text-center border transition-colors cursor-pointer ${
              starFilter !== null || openDropdown === 'star'
                ? 'border-[#EE4D2D] bg-[#FFF5F2] text-[#EE4D2D]'
                : 'border-transparent bg-[#F5F5F5] text-[#222222]'
            }`}
          >
            <div className="text-[12.5px] leading-tight inline-flex items-center justify-center gap-0.5">
              <span>Estrela</span>
              <Star className="w-3 h-3 fill-[#FFAD28] text-[#FFAD28]" />
              <ChevronDown className="w-3 h-3 text-[#777777]" />
            </div>
            <div className="text-[11px] text-[#757575] tabular-nums">
              ({starFilter ? `${starFilter} ★` : 'Tudo'})
            </div>
          </button>

          {/* Variação Dropdown Trigger */}
          <button
            type="button"
            onClick={() => setOpenDropdown((p) => (p === 'variation' ? null : 'variation'))}
            className={`py-1.5 px-1 rounded-[3px] text-center border transition-colors cursor-pointer ${
              variationFilter !== 'all' || openDropdown === 'variation'
                ? 'border-[#EE4D2D] bg-[#FFF5F2] text-[#EE4D2D]'
                : 'border-transparent bg-[#F5F5F5] text-[#222222]'
            }`}
          >
            <div className="text-[12.5px] leading-tight inline-flex items-center justify-center gap-0.5">
              <span>Variação</span>
              <ChevronDown className="w-3 h-3 text-[#777777]" />
            </div>
            <div className="text-[11px] text-[#757575] truncate">
              ({variationFilter === 'all' ? 'Tudo' : `${variationFilter} Cáps.`})
            </div>
          </button>
        </div>

        {/* Dropdown Panel for Estrela */}
        {openDropdown === 'star' && (
          <div className="mt-2 p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setStarFilter(null);
                setOpenDropdown(null);
              }}
              className={`px-3 py-1 rounded text-[12px] border cursor-pointer ${
                starFilter === null
                  ? 'border-[#EE4D2D] text-[#EE4D2D] bg-white'
                  : 'border-[#E0E0E0] bg-white text-[#444444]'
              }`}
            >
              Todas
            </button>
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStarFilter(s);
                  setOpenDropdown(null);
                }}
                className={`px-2.5 py-1 rounded text-[12px] border inline-flex items-center gap-1 cursor-pointer ${
                  starFilter === s
                    ? 'border-[#EE4D2D] text-[#EE4D2D] bg-white'
                    : 'border-[#E0E0E0] bg-white text-[#444444]'
                }`}
              >
                <span>{s}</span>
                <Star className="w-3 h-3 fill-[#FFAD28] text-[#FFAD28]" />
              </button>
            ))}
          </div>
        )}

        {/* Dropdown Panel for Variação */}
        {openDropdown === 'variation' && (
          <div className="mt-2 p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Tudo' },
              { id: '60', label: '60 Cápsulas' },
              { id: '120', label: '120 Cápsulas (Com desconto)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setVariationFilter(opt.id);
                  setOpenDropdown(null);
                }}
                className={`px-3 py-1 rounded text-[12px] border cursor-pointer ${
                  variationFilter === opt.id
                    ? 'border-[#EE4D2D] text-[#EE4D2D] bg-white'
                    : 'border-[#E0E0E0] bg-white text-[#444444]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {/* Tag Pills Row (collapsible matching screenshot 132351) */}
        {showTags && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {tagOptions.map((tag) => {
              const isSelected = activeTag === tag.label;
              return (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => setActiveTag((prev) => (prev === tag.label ? '' : tag.label))}
                  className={`px-3 py-1 rounded-full text-[12px] border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#EE4D2D] text-[#EE4D2D] bg-[#FFF5F2]'
                      : 'border-[#E2E2E2] bg-white text-[#444444] hover:border-[#CCCCCC]'
                  }`}
                >
                  {tag.label} <span className="text-[#888888]">({tag.count})</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex justify-center mt-1.5">
          <button
            type="button"
            onClick={() => setShowTags((p) => !p)}
            aria-label={showTags ? 'Ocultar tags' : 'Mostrar tags'}
            className="p-1 text-[#757575] hover:text-[#222222] cursor-pointer"
          >
            {showTags ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Review List */}
      {filteredReviews.length === 0 ? (
        <div className="bg-white py-14 px-6 text-center text-[#757575]">
          <p className="text-[14px]">Nenhuma avaliação encontrada para este filtro.</p>
          <button
            type="button"
            onClick={() => {
              setTab('all');
              setStarFilter(null);
              setVariationFilter('all');
              setActiveTag('');
            }}
            className="mt-3 px-4 py-1.5 border border-[#EE4D2D] text-[#EE4D2D] text-[13px] rounded cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div>
          {filteredReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              liked={!!likedReviews[review.id]}
              onToggleLike={onToggleLike}
              onOpenMedia={onOpenMedia}
            />
          ))}
        </div>
      )}
    </div>
  );
};
