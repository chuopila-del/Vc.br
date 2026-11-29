import React from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingCart, Trash2, Truck } from 'lucide-react';
import { PRODUCT_INFO, VARIATIONS, formatBRL } from '../data/productData';
import { CartItem } from '../types';

interface CartViewProps {
  items: CartItem[];
  onToggleItem: (variationId: '60' | '120') => void;
  onToggleAll: () => void;
  onUpdateQty: (variationId: '60' | '120', qty: number) => void;
  onRemoveItem: (variationId: '60' | '120') => void;
  onBack: () => void;
  onCheckout: () => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  onToggleItem,
  onToggleAll,
  onUpdateQty,
  onRemoveItem,
  onBack,
  onCheckout,
}) => {
  const allSelected = items.length > 0 && items.every((i) => i.selected);

  const selectedItems = items.filter((i) => i.selected);
  const subtotal = selectedItems.reduce((sum, item) => {
    const v = VARIATIONS.find((x) => x.id === item.variationId);
    return sum + (v ? v.price * item.quantity : 0);
  }, 0);

  const totalSavings = selectedItems.reduce((sum, item) => {
    const v = VARIATIONS.find((x) => x.id === item.variationId);
    return sum + (v ? (v.originalPrice - v.price) * item.quantity : 0);
  }, 0);

  const selectedQty = selectedItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#F5F5F5] pb-[76px]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#EAEAEA] h-[50px] px-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center text-[#EE4D2D] cursor-pointer"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[17px] font-normal text-[#222222]">
          Carrinho de Compras{' '}
          <span className="text-[14px] text-[#757575] tabular-nums">({items.length})</span>
        </h1>
      </header>

      {/* Free Shipping Strip */}
      <div className="bg-[#FFF8E6] px-3.5 py-2.5 flex items-center gap-2 text-[12.5px] text-[#222222] border-b border-[#F2E7C3]">
        <Truck className="w-4 h-4 text-[#26AA99] shrink-0" />
        <span>Use seu cupom Shopee de Frete Grátis nesta compra</span>
      </div>

      {items.length === 0 ? (
        <div className="bg-white mt-2 py-16 px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-[#F5F5F5] mx-auto flex items-center justify-center text-[#CCCCCC]">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <p className="mt-4 text-[14px] text-[#555555]">Seu carrinho da Shopee está vazio</p>
          <button
            type="button"
            onClick={onBack}
            className="mt-4 px-5 py-2 bg-[#EE4D2D] text-white text-[13px] font-medium rounded-[3px] cursor-pointer"
          >
            Voltar às compras
          </button>
        </div>
      ) : (
        <div className="mt-2 bg-white">
          {/* Store Header */}
          <div className="px-3.5 py-3 border-b border-[#F2F2F2] flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleAll}
              className={`w-[18px] h-[18px] rounded-[2px] flex items-center justify-center border transition-colors cursor-pointer ${
                allSelected ? 'bg-[#EE4D2D] border-[#EE4D2D]' : 'border-[#BDBDBD] bg-white'
              }`}
              aria-label="Selecionar todos da loja"
            >
              {allSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
            </button>
            <span className="px-1.5 py-[1px] rounded-[2px] bg-[#EE4D2D] text-white text-[10px] font-semibold">
              Indicado
            </span>
            <span className="text-[14px] font-medium text-[#222222]">{PRODUCT_INFO.storeName}</span>
          </div>

          {/* Cart Items */}
          {items.map((item) => {
            const v = VARIATIONS.find((x) => x.id === item.variationId)!;
            return (
              <div
                key={item.variationId}
                className="px-3.5 py-3.5 border-b border-[#F2F2F2] flex items-start gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => onToggleItem(item.variationId)}
                  className={`mt-7 w-[18px] h-[18px] rounded-[2px] flex items-center justify-center border shrink-0 transition-colors cursor-pointer ${
                    item.selected ? 'bg-[#EE4D2D] border-[#EE4D2D]' : 'border-[#BDBDBD] bg-white'
                  }`}
                  aria-label={`Selecionar ${v.label}`}
                >
                  {item.selected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                </button>

                <img
                  src={v.image}
                  alt={v.label}
                  className="w-[82px] h-[82px] rounded-[3px] border border-[#EAEAEA] object-contain bg-white p-0.5 shrink-0"
                  referrerPolicy="no-referrer"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[13.5px] text-[#222222] leading-snug line-clamp-2">
                      {PRODUCT_INFO.title}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.variationId)}
                      aria-label="Remover item"
                      className="text-[#999999] hover:text-[#EE4D2D] p-1 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-1 inline-block px-2 py-0.5 bg-[#F5F5F5] text-[12px] text-[#666666] rounded-[2px]">
                    Variação: {v.label}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[15px] font-medium text-[#EE4D2D] tabular-nums">
                        R${formatBRL(v.price)}
                      </span>
                      <span className="text-[11px] text-[#999999] line-through tabular-nums">
                        R${formatBRL(v.originalPrice)}
                      </span>
                    </div>

                    <div className="inline-flex items-center border border-[#DCDCDC] rounded-[2px]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.variationId, Math.max(1, item.quantity - 1))}
                        disabled={item.quantity <= 1}
                        className="w-7 h-6 flex items-center justify-center text-[#555555] disabled:opacity-35 border-r border-[#DCDCDC] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 h-6 flex items-center justify-center text-[13px] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQty(item.variationId, Math.min(v.stock, item.quantity + 1))
                        }
                        className="w-7 h-6 flex items-center justify-center text-[#555555] border-l border-[#DCDCDC] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Checkout Bar */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-[#EAEAEA] px-3 py-2 flex items-center justify-between gap-2 z-30 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
          <button
            type="button"
            onClick={onToggleAll}
            className="inline-flex items-center gap-2 text-[13px] text-[#555555] cursor-pointer"
          >
            <span
              className={`w-[18px] h-[18px] rounded-[2px] flex items-center justify-center border ${
                allSelected ? 'bg-[#EE4D2D] border-[#EE4D2D]' : 'border-[#BDBDBD] bg-white'
              }`}
            >
              {allSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
            </span>
            <span>Tudo</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[13px] text-[#222222] tabular-nums">
                Subtotal{' '}
                <span className="text-[16px] font-semibold text-[#EE4D2D]">
                  R${formatBRL(subtotal)}
                </span>
              </div>
              {totalSavings > 0 && (
                <div className="text-[11px] text-[#222222] tabular-nums">
                  Economizou <span className="text-[#EE4D2D]">R${formatBRL(totalSavings)}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={selectedQty === 0}
              onClick={onCheckout}
              className={`px-5 h-[40px] rounded-[3px] text-[14px] font-medium text-white transition-colors tabular-nums ${
                selectedQty > 0
                  ? 'bg-[#EE4D2D] hover:bg-[#E04324] cursor-pointer'
                  : 'bg-[#CCCCCC] cursor-not-allowed'
              }`}
            >
              Continuar ({selectedQty})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
