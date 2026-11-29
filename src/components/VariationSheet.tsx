import React from 'react';
import { Check, Maximize2, Minus, Plus, X } from 'lucide-react';
import { PRODUCT_INFO, VARIATIONS, formatBRL } from '../data/productData';

interface VariationSheetProps {
  open: boolean;
  mode: 'buy' | 'cart';
  selectedVariationId: '60' | '120' | null;
  quantity: number;
  onSelectVariation: (id: '60' | '120') => void;
  onChangeQuantity: (qty: number) => void;
  onZoomImage: (url: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export const VariationSheet: React.FC<VariationSheetProps> = ({
  open,
  mode,
  selectedVariationId,
  quantity,
  onSelectVariation,
  onChangeQuantity,
  onZoomImage,
  onConfirm,
  onClose,
}) => {
  if (!open) return null;

  const selectedVar = selectedVariationId
    ? VARIATIONS.find((v) => v.id === selectedVariationId) || null
    : null;

  const previewImg = selectedVar ? selectedVar.image : VARIATIONS[0].image;
  const stockCount = selectedVar ? selectedVar.stock : PRODUCT_INFO.totalStock;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-fadeIn">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[480px] bg-white rounded-t-[8px] shadow-2xl overflow-hidden z-10">
        {/* Top Product Summary */}
        <div className="p-3.5 flex items-end gap-3 border-b border-[#EFEFEF] relative">
          <div className="relative w-[108px] h-[108px] rounded-[4px] border border-[#EAEAEA] bg-white overflow-hidden shrink-0">
            <img
              src={previewImg}
              alt="Produto selecionado"
              className="w-full h-full object-contain p-1"
              referrerPolicy="no-referrer"
            />
            <button
              type="button"
              onClick={() => onZoomImage(previewImg)}
              aria-label="Ampliar imagem"
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-w-0 pb-1">
            {selectedVar ? (
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-[16px] text-[#999999] line-through tabular-nums">
                  R${formatBRL(selectedVar.originalPrice)}
                </span>
                <span className="text-[19px] font-medium text-[#EE4D2D] tabular-nums">
                  R${formatBRL(selectedVar.price)}
                </span>
              </div>
            ) : (
              <div className="text-[18px] font-medium text-[#EE4D2D] tabular-nums">
                R${formatBRL(VARIATIONS[0].price)} - R${formatBRL(VARIATIONS[1].price)}
              </div>
            )}
            <div className="text-[13px] text-[#757575] mt-1 tabular-nums">
              Estoque: {stockCount}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-[#757575] hover:text-[#222222] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Variations Selection */}
        <div className="p-3.5 border-b border-[#EFEFEF]">
          <div className="text-[14px] text-[#222222] mb-2.5">Quantidade</div>
          <div className="flex flex-wrap gap-2.5">
            {VARIATIONS.map((v) => {
              const active = selectedVariationId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelectVariation(v.id)}
                  className={`relative flex items-center gap-2 px-2.5 py-1.5 rounded-[3px] text-[13px] transition-all cursor-pointer ${
                    active
                      ? 'border border-[#EE4D2D] bg-white text-[#EE4D2D]'
                      : 'border border-transparent bg-[#F5F5F5] text-[#222222] hover:bg-[#ECECEC]'
                  }`}
                >
                  {v.id === '60' && (
                    <img
                      src={v.image}
                      alt={v.label}
                      className="w-7 h-7 object-contain bg-white rounded-[2px] shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <span className="whitespace-nowrap">{v.label}</span>

                  {active && (
                    <span className="absolute top-0 left-0 w-0 h-0 border-t-[16px] border-t-[#EE4D2D] border-r-[16px] border-r-transparent">
                      <Check className="w-2.5 h-2.5 text-white absolute -top-[14px] left-[1px]" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity Stepper */}
        <div className="px-3.5 py-3.5 flex items-center justify-between border-b border-[#EFEFEF]">
          <span className="text-[14px] text-[#222222]">Quantidade</span>

          <div className="inline-flex items-center border border-[#DCDCDC] rounded-[2px] overflow-hidden">
            <button
              type="button"
              onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              aria-label="Diminuir quantidade"
              className="w-9 h-8 flex items-center justify-center text-[#555555] disabled:opacity-35 hover:bg-[#F5F5F5] cursor-pointer border-r border-[#DCDCDC]"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-14 h-8 flex items-center justify-center text-[14px] text-[#EE4D2D] font-medium tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onChangeQuantity(Math.min(stockCount, quantity + 1))}
              aria-label="Aumentar quantidade"
              className="w-9 h-8 flex items-center justify-center text-[#555555] hover:bg-[#F5F5F5] cursor-pointer border-l border-[#DCDCDC]"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="p-3 bg-white pt-6">
          <button
            type="button"
            disabled={!selectedVar}
            onClick={onConfirm}
            className={`w-full h-[44px] rounded-[3px] text-[14px] font-medium uppercase tracking-wide transition-colors ${
              selectedVar
                ? 'bg-[#EE4D2D] hover:bg-[#E04324] active:bg-[#D43B1D] text-white cursor-pointer'
                : 'bg-[#CCCCCC] text-white cursor-not-allowed'
            }`}
          >
            {mode === 'buy' ? 'COMPRE AGORA' : 'ADICIONAR AO CARRINHO'}
          </button>
        </div>
      </div>
    </div>
  );
};
