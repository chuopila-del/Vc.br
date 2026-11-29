import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  MessageCircle,
  MoreHorizontal,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import {
  GALLERY_SLIDES,
  PRODUCT_DESCRIPTION_BLOCKS,
  PRODUCT_INFO,
  REVIEWS,
  VARIATIONS,
  formatBRL,
} from '../data/productData';
import { ReviewMedia } from '../types';
import { ReviewCard } from './ReviewCard';
import { StarRating } from './StarRating';

const SLIDE_TRANSLATE_CLASSES = [
  'translate-x-0',
  '-translate-x-full',
  '-translate-x-[200%]',
  '-translate-x-[300%]',
  '-translate-x-[400%]',
  '-translate-x-[500%]',
  '-translate-x-[600%]',
  '-translate-x-[700%]',
];

interface ProductDetailPageProps {
  selectedVariationId: '60' | '120' | null;
  onSelectVariation: (id: '60' | '120') => void;
  cartCount: number;
  favorite: boolean;
  onToggleFavorite: () => void;
  likedReviews: Record<string, boolean>;
  onToggleReviewLike: (id: string) => void;
  onOpenCart: () => void;
  onOpenAllReviews: (initialFilter?: string) => void;
  onOpenVariationSheet: (mode: 'buy' | 'cart') => void;
  onOpenChat: () => void;
  onOpenStore: () => void;
  onOpenSpecs: () => void;
  onOpenShippingInfo: () => void;
  onOpenInstallments: () => void;
  onOpenGalleryZoom: (index: number) => void;
  onOpenReviewMedia: (media: ReviewMedia[], index: number, author: string) => void;
  showBanner: boolean;
  onDismissBanner: () => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenOrders: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  selectedVariationId,
  onSelectVariation,
  cartCount,
  favorite,
  onToggleFavorite,
  likedReviews,
  onToggleReviewLike,
  onOpenCart,
  onOpenAllReviews,
  onOpenVariationSheet,
  onOpenChat,
  onOpenStore,
  onOpenSpecs,
  onOpenShippingInfo,
  onOpenInstallments,
  onOpenGalleryZoom,
  onOpenReviewMedia,
  showBanner,
  onDismissBanner,
  user,
  onSignIn,
  onSignOut,
  onOpenOrders,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 240);
      setShowScrollTop(y > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showQuickToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const activeVariation = selectedVariationId
    ? VARIATIONS.find((v) => v.id === selectedVariationId) || null
    : null;

  const displayPrice = activeVariation ? activeVariation.price : PRODUCT_INFO.defaultDisplayPrice;
  const displayOriginalPrice = activeVariation
    ? activeVariation.originalPrice
    : PRODUCT_INFO.defaultOriginalPrice;

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIndex((prev) => (prev === 0 ? GALLERY_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIndex((prev) => (prev === GALLERY_SLIDES.length - 1 ? 0 : prev + 1));
  };

  const handleThumbnailVariationClick = (vId: '60' | '120') => {
    onSelectVariation(vId);
  };

  const previewReviews = REVIEWS.slice(0, 2);

  return (
    <div className="min-h-screen bg-[#F5F5F5] pb-[64px] relative">
      {/* Top Dismissible Shopee Black Friday Promo Banner (matching screenshot 092422) */}
      {showBanner && (
        <div className="bg-gradient-to-r from-[#FF4B1F] via-[#FF5E24] to-[#FF3D00] text-white px-2 py-1.5 flex items-center justify-between gap-1.5 z-30 relative">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Fechar banner promocional"
              className="w-5 h-5 rounded-full bg-black/20 flex items-center justify-center shrink-0 hover:bg-black/35 cursor-pointer"
            >
              <X className="w-3 h-3 text-white" />
            </button>
            <div className="w-7 h-7 rounded bg-[#EE4D2D] border border-white/40 flex flex-col items-center justify-center shrink-0 leading-none shadow-sm">
              <span className="text-[11px] font-bold">S</span>
              <span className="text-[5px] uppercase tracking-tighter">BLACK</span>
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-extrabold tracking-tight leading-none">
                BLACK FRIDAY
              </div>
              <div className="flex items-center gap-1 mt-0.5 text-[7.5px] leading-none font-bold">
                <span className="bg-[#111111] px-1 py-0.5 rounded-[2px] whitespace-nowrap">
                  FRETE GRÁTIS
                </span>
                <span className="bg-[#FFC107] text-[#111111] px-1 py-0.5 rounded-[2px] whitespace-nowrap">
                  R$23 MILHÕES EM CUPONS
                </span>
                <span className="bg-[#111111] px-1 py-0.5 rounded-[2px] hidden xs:inline whitespace-nowrap">
                  50% OFF
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenShippingInfo();
            }}
            className="bg-white text-[#EE4D2D] text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 shadow-sm active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
          >
            Baixe aqui
          </button>
        </div>
      )}

      {/* Sticky Scrolled Header (appears on scroll, matching screenshot 132101) */}
      <header
        className={`fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 transition-all duration-200 ${
          scrolled
            ? 'bg-white border-b border-[#EAEAEA] shadow-xs translate-y-0 opacity-100'
            : 'pointer-events-none opacity-0 -translate-y-2'
        }`}
      >
        <div className="h-[48px] px-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-9 h-9 flex items-center justify-center text-[#EE4D2D] cursor-pointer"
            aria-label="Voltar ao topo"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="flex-1 text-[16px] font-medium text-[#222222] truncate">
            {PRODUCT_INFO.shortTitle}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenCart}
              className="relative w-9 h-9 flex items-center justify-center text-[#EE4D2D] cursor-pointer"
              aria-label="Abrir carrinho"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EE4D2D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums border border-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              className="w-9 h-9 flex items-center justify-center text-[#EE4D2D] cursor-pointer"
              aria-label="Mais opções"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Product Image Gallery */}
      <div className="relative bg-white w-full aspect-square overflow-hidden select-none">
        {/* Floating Top Controls over Gallery */}
        <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between pointer-events-none">
          <button
            type="button"
            onClick={() => showQuickToast('Você já está na página principal do produto')}
            className="pointer-events-auto w-9 h-9 rounded-full bg-black/30 hover:bg-black/45 text-white flex items-center justify-center backdrop-blur-[2px] cursor-pointer transition-colors"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 pointer-events-auto relative">
            <button
              type="button"
              onClick={onOpenCart}
              className="relative w-9 h-9 rounded-full bg-black/30 hover:bg-black/45 text-white flex items-center justify-center backdrop-blur-[2px] cursor-pointer transition-colors"
              aria-label="Carrinho de compras"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EE4D2D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums border border-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              className="w-9 h-9 rounded-full bg-black/30 hover:bg-black/45 text-white flex items-center justify-center backdrop-blur-[2px] cursor-pointer transition-colors"
              aria-label="Menu"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dropdown Menu for "..." */}
        {menuOpen && (
          <div className="fixed top-14 right-4 md:absolute md:top-14 md:right-3 z-40 bg-white rounded-md shadow-xl border border-[#EAEAEA] py-1.5 w-48 text-[13px] text-[#222222]">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenOrders();
              }}
              className="w-full text-left px-3.5 py-2 hover:bg-[#F5F5F5] cursor-pointer"
            >
              Meus pedidos
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                if (user) {
                  onSignOut();
                } else {
                  onSignIn();
                }
              }}
              className="w-full text-left px-3.5 py-2 hover:bg-[#F5F5F5] cursor-pointer text-[#EE4D2D] font-medium"
            >
              {user ? `Sair (${user.displayName?.split(' ')[0] || 'Conta'})` : 'Entrar com Google'}
            </button>
            <div className="my-1 border-t border-[#F2F2F2]" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
                showQuickToast('Link do produto copiado!');
              }}
              className="w-full text-left px-3.5 py-2 hover:bg-[#F5F5F5] cursor-pointer"
            >
              Compartilhar produto
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenStore();
              }}
              className="w-full text-left px-3.5 py-2 hover:bg-[#F5F5F5] cursor-pointer"
            >
              Visitar TechSmart Brasil
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAllReviews();
              }}
              className="w-full text-left px-3.5 py-2 hover:bg-[#F5F5F5] cursor-pointer"
            >
              Ver avaliações (134)
            </button>
            <div className="my-1 border-t border-[#F2F2F2]" />
            <a
              href="/site-pharmlab.zip"
              download="site-pharmlab.zip"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-left px-3.5 py-2 hover:bg-[#F5F5F5] text-[#26AA99] font-medium"
            >
              Baixar site (.zip)
            </a>
          </div>
        )}

        {/* Horizontal Slide Track (moves sideways ONLY when clicking arrows) */}
        <div
          className={`flex h-full transition-transform duration-300 ease-out ${
            SLIDE_TRANSLATE_CLASSES[slideIndex] || 'translate-x-0'
          }`}
        >
          {GALLERY_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => onOpenGalleryZoom(idx)}
              className="w-full h-full shrink-0 flex items-center justify-center bg-white cursor-zoom-in"
              aria-label={`Ampliar imagem ${idx + 1} do produto`}
            >
              <img
                src={slide.url}
                alt={slide.alt}
                className={`w-full h-full ${
                  slide.fit === 'cover' ? 'object-cover' : 'object-contain p-2'
                }`}
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>

        {/* Left Prev Arrow */}
        <button
          type="button"
          onClick={handlePrevSlide}
          aria-label="Imagem anterior"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-11 rounded-r-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center cursor-pointer transition-colors z-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Next Arrow */}
        <button
          type="button"
          onClick={handleNextSlide}
          aria-label="Próxima imagem"
          className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-11 rounded-l-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center cursor-pointer transition-colors z-10"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom-right Slide Counter Pill */}
        <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-white/90 border border-[#D9D9D9] text-[#444444] text-[12px] font-medium tabular-nums shadow-xs z-10">
          {slideIndex + 1}/{GALLERY_SLIDES.length}
        </div>
      </div>

      {/* Variations Thumbnail Strip */}
      <div className="bg-white px-3.5 pt-2.5 pb-3 border-t border-[#F3F3F3]">
        <div className="text-[13px] text-[#555555] mb-2">
          {activeVariation ? (
            <span>
              Quantidade:{' '}
              <strong className="font-semibold text-[#222222]">{activeVariation.label}</strong>
            </span>
          ) : (
            <span>2 Variações Disponíveis</span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {VARIATIONS.map((variation) => {
            const isSelected = selectedVariationId === variation.id;
            return (
              <button
                key={variation.id}
                type="button"
                onClick={() => handleThumbnailVariationClick(variation.id)}
                className={`w-[54px] h-[54px] rounded-[4px] bg-white overflow-hidden p-0.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[1.5px] border-[#EE4D2D] shadow-xs'
                    : 'border border-[#E5E5E5] hover:border-[#BBBBBB]'
                }`}
                aria-label={`Selecionar ${variation.label}`}
              >
                <img
                  src={variation.image}
                  alt={variation.label}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Price, Sold Count, Favorite & Title Block */}
      <div className="bg-white px-3.5 pt-2 pb-3 border-t border-[#F2F2F2]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[22px] font-medium text-[#EE4D2D] tabular-nums leading-tight">
              <span className="text-[14px] mr-0.5">R$</span>
              {formatBRL(displayPrice)}
            </span>
            <span className="text-[13px] text-[#999999] line-through tabular-nums">
              R${formatBRL(displayOriginalPrice)}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[12px] text-[#555555] tabular-nums">
              {PRODUCT_INFO.soldCount} Vendidos
            </span>
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={favorite ? 'Remover dos favoritos' : 'Favoritar produto'}
              className="p-1 cursor-pointer active:scale-90 transition-transform"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  favorite ? 'fill-[#EE4D2D] text-[#EE4D2D]' : 'text-[#555555]'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Installments Row */}
        <button
          type="button"
          onClick={onOpenInstallments}
          className="mt-0.5 inline-flex items-center gap-0.5 text-[12px] text-[#222222] hover:text-[#EE4D2D] cursor-pointer tabular-nums"
        >
          <span>
            Ou R${formatBRL(displayPrice)} em até {PRODUCT_INFO.installmentsCount}x R$
            {formatBRL(
              activeVariation
                ? Number((activeVariation.price / 10).toFixed(2))
                : PRODUCT_INFO.installmentValue
            )}
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#888888]" />
        </button>

        {/* Indicado Badge + Product Title */}
        <div className="mt-2.5 text-[15px] leading-[1.35] text-[#222222] font-normal">
          <span className="inline-block align-middle mr-1.5 px-1.5 py-[1px] rounded-[2px] bg-[#EE4D2D] text-white text-[11px] font-semibold leading-tight">
            Indicado
          </span>
          <span className="align-middle">{PRODUCT_INFO.title}</span>
        </div>
      </div>

      {/* Free Shipping Bar */}
      <button
        type="button"
        onClick={onOpenShippingInfo}
        className="mt-2 w-full bg-white px-3.5 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2 text-[13px] flex-wrap">
          <Truck className="w-4 h-4 text-[#26AA99] shrink-0" />
          <span className="text-[#26AA99] font-medium">Frete grátis</span>
          <span className="text-[#999999] line-through tabular-nums">
            R${formatBRL(PRODUCT_INFO.shippingPrice)}
          </span>
          <span className="text-[#222222] tabular-nums">R$0,00 com cupom</span>
        </div>
        <ChevronRight className="w-4 h-4 text-[#999999] shrink-0" />
      </button>

      {/* Store Card (TechSmart Brasil) */}
      <div className="mt-2 bg-white px-3.5 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-14 h-14 rounded-full border border-[#EAEAEA] overflow-hidden bg-white shrink-0">
              <img
                src={PRODUCT_INFO.storeAvatar}
                alt={PRODUCT_INFO.storeName}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-medium text-[#222222] truncate">
                {PRODUCT_INFO.storeName}
              </div>
              <div className="text-[12px] text-[#888888] mt-0.5">
                {PRODUCT_INFO.storeActive}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenStore}
            className="px-3 py-1.5 border border-[#EE4D2D] text-[#EE4D2D] text-[13px] font-medium rounded-[3px] shrink-0 hover:bg-[#EE4D2D]/5 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            Ver página da Loja
          </button>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#F4F4F4] flex items-center gap-4 text-[12px] text-[#555555] tabular-nums">
          <div>
            <span className="text-[#EE4D2D] font-medium">{PRODUCT_INFO.storeProductsCount}</span>{' '}
            produtos
          </div>
          <div>
            <span className="text-[#EE4D2D] font-medium">{PRODUCT_INFO.storeRating}</span>{' '}
            Avaliação
          </div>
          <div>
            <span className="text-[#EE4D2D] font-medium">{PRODUCT_INFO.storeChatResponse}</span>{' '}
            Resposta do Chat
          </div>
        </div>
      </div>

      {/* Specification Row */}
      <button
        type="button"
        onClick={onOpenSpecs}
        className="mt-2 w-full bg-white px-3.5 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
      >
        <span className="text-[14px] font-medium text-[#222222]">Especificação</span>
        <span className="inline-flex items-center gap-1 text-[13px] text-[#757575]">
          Estoque,Marca <ChevronRight className="w-4 h-4 text-[#999999]" />
        </span>
      </button>

      {/* Description Section */}
      <div className="mt-2 bg-white">
        <div className="px-3.5 pt-3.5 pb-2">
          <h2 className="text-[14px] font-medium text-[#222222]">Descrição</h2>
        </div>

        <div className="px-3.5 pb-3 text-[13.5px] leading-[1.55] text-[#555555] space-y-3.5">
          <p>{PRODUCT_DESCRIPTION_BLOCKS[0]}</p>

          {descExpanded &&
            PRODUCT_DESCRIPTION_BLOCKS.slice(1).map((block, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {block}
              </p>
            ))}
        </div>

        <button
          type="button"
          onClick={() => setDescExpanded((prev) => !prev)}
          className="w-full py-2.5 border-t border-[#F2F2F2] text-[13px] font-medium text-[#EE4D2D] flex items-center justify-center gap-1 hover:bg-[#FAFAFA] cursor-pointer"
        >
          <span>{descExpanded ? 'Ver Menos' : 'Ver Mais'}</span>
          {descExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Reviews Preview Section */}
      <div className="mt-2 bg-white">
        <div className="px-3.5 pt-3.5 pb-2.5 border-b border-[#F2F2F2]">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-medium text-[#222222]">Avaliações do produto</h2>
            <button
              type="button"
              onClick={() => onOpenAllReviews()}
              className="inline-flex items-center gap-0.5 text-[13px] text-[#EE4D2D] font-medium cursor-pointer"
            >
              Ver tudo <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <StarRating rating={PRODUCT_INFO.rating} size={14} />
            <span className="text-[13px] text-[#EE4D2D] font-medium tabular-nums">
              {PRODUCT_INFO.rating}/5
            </span>
            <span className="text-[12.5px] text-[#757575] tabular-nums">
              ({PRODUCT_INFO.reviewCount} Resenhas)
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => onOpenAllReviews('Resultados Rápidos')}
              className="px-2.5 py-1 rounded-[2px] bg-[#F5F5F5] text-[12px] text-[#444444] whitespace-nowrap hover:bg-[#EBEBEB] cursor-pointer"
            >
              Resultados Rápidos <span className="text-[#888888]">(1)</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAllReviews('Bom Custo-Benefício')}
              className="px-2.5 py-1 rounded-[2px] bg-[#F5F5F5] text-[12px] text-[#444444] whitespace-nowrap hover:bg-[#EBEBEB] cursor-pointer"
            >
              Bom Custo-Benefício <span className="text-[#888888]">(1)</span>
            </button>
          </div>
        </div>

        {/* First 2 Reviews */}
        {previewReviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            liked={!!likedReviews[review.id]}
            onToggleLike={onToggleReviewLike}
            onOpenMedia={onOpenReviewMedia}
          />
        ))}

        {/* See All Reviews Link */}
        <button
          type="button"
          onClick={() => onOpenAllReviews()}
          className="w-full py-3.5 text-[13.5px] text-[#EE4D2D] font-medium flex items-center justify-center gap-1 hover:bg-[#FAFAFA] cursor-pointer"
        >
          <span>See All Reviews ({PRODUCT_INFO.reviewCount})</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Scroll to Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Voltar ao topo"
          className="fixed bottom-[72px] right-4 md:right-[calc(50%-224px)] z-30 w-10 h-10 rounded-full bg-white border border-[#E0E0E0] shadow-md flex items-center justify-center text-[#EE4D2D] hover:bg-[#FAFAFA] cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-black/80 text-white text-[13px] px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      {/* Fixed Bottom Action Bar (exact match to screenshots) */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] h-[54px] z-30 flex items-stretch shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
        {/* Teal Left Actions */}
        <div className="w-[54%] bg-[#26AA99] text-white flex items-stretch">
          <button
            type="button"
            onClick={onOpenChat}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-[#219687] active:bg-[#1e877a] transition-colors cursor-pointer px-1"
          >
            <MessageCircle className="w-[18px] h-[18px]" />
            <span className="text-[10.5px] leading-none whitespace-nowrap">Conversar agora</span>
          </button>
          <div className="w-[1px] my-2.5 bg-white/30" />
          <button
            type="button"
            onClick={() => onOpenVariationSheet('cart')}
            className="flex-[1.15] flex flex-col items-center justify-center gap-0.5 hover:bg-[#219687] active:bg-[#1e877a] transition-colors cursor-pointer px-1"
          >
            <ShoppingCart className="w-[18px] h-[18px]" />
            <span className="text-[10.5px] leading-none whitespace-nowrap">
              Adicionar ao carrinho
            </span>
          </button>
        </div>

        {/* Orange Primary CTA */}
        <button
          type="button"
          onClick={() => onOpenVariationSheet('buy')}
          className="flex-1 bg-[#EE4D2D] hover:bg-[#E04324] active:bg-[#D43B1D] text-white text-[14.5px] font-medium flex items-center justify-center transition-colors cursor-pointer"
        >
          Compre agora
        </button>
      </div>
    </div>
  );
};
