import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleDollarSign,
  CreditCard as CreditCardIcon,
  HelpCircle,
  LogIn,
  MapPin,
  Ticket,
  X,
} from 'lucide-react';
import { AVAILABLE_COUPONS, PRODUCT_INFO, VARIATIONS, formatBRL } from '../data/productData';
import { Address, CartItem, Coupon, CreditCard } from '../types';

interface CheckoutPageProps {
  items: CartItem[];
  selectedAddress: Address | null;
  selectedCard: CreditCard | null;
  paymentMethod: 'card';
  onSelectPaymentMethod: (method: 'card') => void;
  onOpenAddress: () => void;
  onOpenCardModal: () => void;
  storeCoupon: Coupon | null;
  platformCoupon: Coupon | null;
  onApplyStoreCoupon: (c: Coupon | null) => void;
  onApplyPlatformCoupon: (c: Coupon | null) => void;
  sellerMessage: string;
  onChangeSellerMessage: (msg: string) => void;
  shippingType: 'standard' | 'express';
  onChangeShippingType: (type: 'standard' | 'express') => void;
  onPlaceOrder: () => void;
  onBack: () => void;
  user: User | null;
  onSignIn: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  items,
  selectedAddress,
  selectedCard,
  paymentMethod,
  onSelectPaymentMethod,
  onOpenAddress,
  onOpenCardModal,
  storeCoupon,
  platformCoupon,
  onApplyStoreCoupon,
  onApplyPlatformCoupon,
  sellerMessage,
  onChangeSellerMessage,
  shippingType,
  onChangeShippingType,
  onPlaceOrder,
  onBack,
  user,
  onSignIn,
}) => {
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [draftMsg, setDraftMsg] = useState(sellerMessage);
  const [shippingModalOpen, setShippingModalOpen] = useState(false);
  const [couponModalScope, setCouponModalScope] = useState<'store' | 'platform' | null>(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [showCoinsInfo, setShowCoinsInfo] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const originalProductsTotal = items.reduce((s, item) => {
    const v = VARIATIONS.find((x) => x.id === item.variationId);
    return s + (v ? v.originalPrice * item.quantity : 0);
  }, 0);
  const discountedProductsTotal = items.reduce((s, item) => {
    const v = VARIATIONS.find((x) => x.id === item.variationId);
    return s + (v ? v.price * item.quantity : 0);
  }, 0);

  const productDiscount = Math.max(0, originalProductsTotal - discountedProductsTotal);
  const baseShipping = shippingType === 'standard' ? PRODUCT_INFO.shippingPrice : 18.9;

  const shippingDiscount =
    platformCoupon?.type === 'shipping' ? Math.min(baseShipping, platformCoupon.amount) : 0;
  const storeDiscount =
    storeCoupon && discountedProductsTotal >= storeCoupon.minSpend ? storeCoupon.amount : 0;
  const platformDiscount =
    platformCoupon?.type === 'discount' && discountedProductsTotal >= platformCoupon.minSpend
      ? platformCoupon.amount
      : 0;

  const totalCouponSavings = shippingDiscount + storeDiscount + platformDiscount;
  const finalShipping = Math.max(0, baseShipping - shippingDiscount);
  const grandTotal = Math.max(0, discountedProductsTotal + finalShipping - storeDiscount - platformDiscount);
  const totalSaved = productDiscount + totalCouponSavings;

  const handleCouponCodeSubmit = () => {
    const code = couponCodeInput.trim().toUpperCase();
    if (!code) return;
    const found = AVAILABLE_COUPONS.find((c) => c.code === code);
    if (!found) {
      setCouponError('Código inválido. Tente FRETEGRATIS, SHOPEE10, PHARM10 ou TECH5.');
      return;
    }
    if (discountedProductsTotal < found.minSpend) {
      setCouponError(`Pedido mínimo de R$${formatBRL(found.minSpend)} para este cupom.`);
      return;
    }
    if (found.scope === 'store') {
      onApplyStoreCoupon(found);
    } else {
      onApplyPlatformCoupon(found);
    }
    setCouponError('');
    setCouponCodeInput('');
    setCouponModalScope(null);
  };

  const handleSubmitOrder = () => {
    if (!selectedAddress) {
      setValidationError('Por favor selecione um endereço de entrega antes de continuar.');
      return;
    }
    if (!selectedCard) {
      setValidationError('Por favor adicione ou selecione um cartão de crédito.');
      onOpenCardModal();
      return;
    }
    setValidationError(null);
    onPlaceOrder();
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] pb-[84px]">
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
        <h1 className="text-[18px] font-normal text-[#222222]">Continuar</h1>
      </header>

      <div className="p-2.5 space-y-2.5">
        {!user && (
          <div className="bg-[#FFF8F6] border border-[#FFD6CC] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-[12.5px] text-[#444444]">
              Entre com Google para salvar seu pedido na conta.
            </span>
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#EE4D2D] text-white text-[12px] font-medium shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Entrar</span>
            </button>
          </div>
        )}
        {/* Address Card */}
        <button
          type="button"
          onClick={onOpenAddress}
          className="w-full bg-white rounded-[8px] p-3.5 flex items-center justify-between gap-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-[#EE4D2D] shrink-0 mt-0.5 fill-[#EE4D2D]/15" />
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-[#222222]">Endereço de entrega</div>
              {selectedAddress ? (
                <div className="mt-1 text-[12.5px] text-[#555555] leading-relaxed">
                  <div className="text-[#222222] font-medium">
                    {selectedAddress.fullName} | {selectedAddress.phone}
                  </div>
                  <div>
                    {selectedAddress.street}, {selectedAddress.noNumber ? 'S/N' : selectedAddress.number}
                    {selectedAddress.complement ? ` - ${selectedAddress.complement}` : ''}
                  </div>
                  <div>
                    {selectedAddress.neighborhood}, {selectedAddress.stateCity}, CEP{' '}
                    {selectedAddress.cep}
                  </div>
                </div>
              ) : (
                <div className="mt-1 text-[13px] text-[#E0352B]">
                  Por favor selecione endereço
                </div>
              )}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#999999] shrink-0" />
        </button>

        {/* Store & Product Card */}
        <div className="bg-white rounded-[8px] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {/* Store Row */}
          <div className="px-3.5 pt-3 pb-2 flex items-center gap-2">
            <span className="px-1.5 py-[1px] rounded-[2px] bg-[#EE4D2D] text-white text-[10.5px] font-semibold">
              Indicado
            </span>
            <span className="text-[14px] font-medium text-[#222222]">
              {PRODUCT_INFO.storeName}
            </span>
          </div>

          {/* Items */}
          {items.map((item) => {
            const v = VARIATIONS.find((x) => x.id === item.variationId)!;
            return (
              <div key={item.variationId} className="px-3.5 py-2.5 flex items-start gap-3">
                <img
                  src={v.image}
                  alt={v.label}
                  className="w-[74px] h-[74px] rounded-[4px] border border-[#F0F0F0] object-contain bg-white p-0.5 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] text-[#222222] truncate">
                    {PRODUCT_INFO.checkoutTitle}
                  </div>
                  <div className="text-[12.5px] text-[#757575] mt-0.5">{v.label}</div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[14px] text-[#EE4D2D] font-medium tabular-nums">
                      R$ {formatBRL(v.price)}
                    </span>
                    <span className="text-[12.5px] text-[#555555] tabular-nums">
                      x{item.quantity}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Cupom da Loja */}
          <button
            type="button"
            onClick={() => {
              setCouponError('');
              setCouponModalScope('store');
            }}
            className="w-full px-3.5 py-3 border-t border-[#F3F3F3] flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFA] cursor-pointer"
          >
            <span className="text-[13.5px] text-[#222222]">Cupom da Loja</span>
            <span className="inline-flex items-center gap-1 text-[13px] text-[#999999] text-right">
              {storeCoupon ? (
                <span className="text-[#EE4D2D] font-medium">
                  {storeCoupon.code} (-R${formatBRL(storeDiscount)})
                </span>
              ) : (
                <span>Selecione ou digite o código</span>
              )}
              <ChevronRight className="w-4 h-4 shrink-0" />
            </span>
          </button>

          {/* Mensagem para o vendedor */}
          <button
            type="button"
            onClick={() => {
              setDraftMsg(sellerMessage);
              setMessageModalOpen(true);
            }}
            className="w-full px-3.5 py-3 border-t border-[#F3F3F3] flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFA] cursor-pointer"
          >
            <span className="text-[13.5px] text-[#222222] shrink-0">
              Mensagem para o vendedor:
            </span>
            <span className="inline-flex items-center gap-1 text-[13px] text-[#999999] truncate">
              <span className="truncate">{sellerMessage || 'Digite ...'}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </span>
          </button>

          {/* Opção de Envio */}
          <div className="px-3.5 py-3 border-t border-[#F3F3F3]">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[14px] font-medium text-[#222222]">Opção de Envio</span>
              <button
                type="button"
                onClick={() => setShippingModalOpen(true)}
                className="inline-flex items-center gap-0.5 text-[13px] text-[#555555] hover:text-[#EE4D2D] cursor-pointer"
              >
                <span>Ver Mais</span>
                <ChevronRight className="w-4 h-4 text-[#999999]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShippingModalOpen(true)}
              className="w-full relative rounded-[6px] border border-[#26AA99] bg-[#F7FCFB] px-3.5 py-3 text-left cursor-pointer"
            >
              <span className="absolute top-0 left-0 w-0 h-0 border-t-[18px] border-t-[#26AA99] border-r-[18px] border-r-transparent rounded-tl-[5px]">
                <Check className="w-2.5 h-2.5 text-white absolute -top-[16px] left-[2px]" strokeWidth={3} />
              </span>
              <div className="flex items-center justify-between pl-1">
                <span className="text-[13.5px] text-[#222222] font-normal">
                  {shippingType === 'standard' ? 'Entrega Padrão' : 'Entrega Expressa'}
                </span>
                <span className="text-[13.5px] text-[#222222] tabular-nums">
                  {shippingDiscount > 0 ? (
                    <>
                      <span className="line-through text-[#999999] mr-1.5">
                        R${formatBRL(baseShipping)}
                      </span>
                      <span className="text-[#26AA99] font-medium">
                        R${formatBRL(finalShipping)}
                      </span>
                    </>
                  ) : (
                    `R$${formatBRL(finalShipping)}`
                  )}
                </span>
              </div>
              <div className="pl-1 mt-1 text-[12.5px] text-[#555555]">
                {shippingType === 'standard'
                  ? PRODUCT_INFO.shippingEstimate
                  : 'Chega em 2 dias úteis'}
              </div>
            </button>
          </div>

          {/* Total de itens */}
          <div className="px-3.5 py-3 border-t border-[#F3F3F3] flex items-center justify-between text-[14px]">
            <span className="text-[#222222] tabular-nums">Total de {totalQty} itens</span>
            <span className="font-semibold text-[#222222] tabular-nums">
              R${formatBRL(discountedProductsTotal + finalShipping - storeDiscount)}
            </span>
          </div>
        </div>

        {/* Cupom de Desconto & Moedas */}
        <div className="bg-white rounded-[8px] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <button
            type="button"
            onClick={() => {
              setCouponError('');
              setCouponModalScope('platform');
            }}
            className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFA] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#EE4D2D]" />
              <span className="text-[13.5px] text-[#222222]">Cupom de Desconto</span>
            </div>
            <div className="inline-flex items-center gap-1 text-[12.5px] text-[#999999] text-right">
              {platformCoupon ? (
                <span className="text-[#EE4D2D] font-medium">
                  {platformCoupon.title}
                </span>
              ) : (
                <span>Selecione ou digite o código</span>
              )}
              <ChevronRight className="w-4 h-4 shrink-0" />
            </div>
          </button>

          <div className="px-3.5 py-3 border-t border-[#F3F3F3] flex items-center gap-2">
            <CircleDollarSign className="w-4 h-4 text-[#F5A623]" />
            <span className="text-[13.5px] text-[#222222]">Sem moedas para aplicar</span>
            <button
              type="button"
              onClick={() => setShowCoinsInfo((p) => !p)}
              aria-label="Sobre moedas Shopee"
              className="text-[#999999] hover:text-[#555555] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
          {showCoinsInfo && (
            <div className="px-3.5 pb-3 text-[12px] text-[#757575]">
              Você ainda não possui Moedas Shopee disponíveis para resgatar neste pedido.
            </div>
          )}
        </div>

        {/* Métodos de pagamento */}
        <div className="bg-white rounded-[8px] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="px-3.5 py-3 flex items-center justify-between border-b border-[#F3F3F3]">
            <span className="text-[14px] font-medium text-[#222222]">Métodos de pagamento</span>
            <ChevronRight className="w-4 h-4 text-[#999999]" />
          </div>

          <div className="px-3.5 pt-2.5 pb-1 flex items-center gap-1.5 text-[12px] text-[#888888]">
            <span>Processado por Maree</span>
            <span className="w-4 h-4 rounded-full bg-[#FF6B00] text-white text-[9px] font-bold inline-flex items-center justify-center">
              M
            </span>
          </div>

          {/* Cartão de Crédito (Método Único) */}
          <div className="px-3.5 py-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectPaymentMethod('card');
                setValidationError(null);
                onOpenCardModal();
              }}
              className="flex-1 flex items-start gap-3 text-left cursor-pointer"
            >
              <div className="w-6 h-6 flex items-center justify-center text-[#1E73BE] mt-0.5">
                <CreditCardIcon className="w-5 h-5 fill-[#1E73BE]/15" />
              </div>
              <div>
                <div className="text-[14px] text-[#222222]">Cartão de Crédito</div>
                <div className="text-[12.5px] text-[#1E73BE] mt-0.5">
                  {selectedCard
                    ? `${selectedCard.brand} •••• ${selectedCard.last4} (Alterar)`
                    : 'Inserir / selecionar cartão'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectPaymentMethod('card');
                setValidationError(null);
                if (!selectedCard) onOpenCardModal();
              }}
              aria-label="Selecionar Cartão de Crédito"
              className={`w-[20px] h-[20px] rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                paymentMethod === 'card'
                  ? 'border-[#EE4D2D] bg-[#EE4D2D]'
                  : 'border-[#CCCCCC] bg-white'
              }`}
            >
              {paymentMethod === 'card' && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
            </button>
          </div>
        </div>

        {/* Detalhes de Pagamento */}
        <div className="bg-white rounded-[8px] p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-[14px] font-medium text-[#222222] mb-3">
            Detalhes de Pagamento
          </div>
          <div className="space-y-2 text-[13px] tabular-nums">
            <div className="flex items-center justify-between text-[#555555]">
              <span>Total dos Produtos</span>
              <span>R${formatBRL(discountedProductsTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-[#555555]">
              <span>Total do Frete</span>
              <span>R${formatBRL(baseShipping)}</span>
            </div>
            {totalCouponSavings > 0 && (
              <div className="flex items-center justify-between text-[#555555]">
                <span>Desconto de Cupons</span>
                <span className="text-[#EE4D2D]">-R${formatBRL(totalCouponSavings)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-[#F2F2F2] flex items-center justify-between text-[14.5px] font-medium text-[#222222]">
              <span>Pagamento total</span>
              <span>R${formatBRL(grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Inline Validation Alert */}
        {validationError && (
          <div className="bg-[#FFF2F0] border border-[#FFCCC7] text-[#CF1322] text-[12.5px] rounded-[6px] px-3.5 py-2.5">
            {validationError}
          </div>
        )}
      </div>

      {/* Bottom Sticky Checkout Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-[#EAEAEA] px-3.5 py-2 flex items-center justify-end gap-3.5 z-30 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
        <div className="text-right tabular-nums">
          <div className="text-[13px] text-[#222222]">
            Total{' '}
            <span className="text-[17px] font-semibold text-[#EE4D2D]">
              R${formatBRL(grandTotal)}
            </span>
          </div>
          <div className="text-[11.5px] text-[#222222]">
            Economizou <span className="text-[#EE4D2D]">R${formatBRL(totalSaved)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmitOrder}
          className="px-7 h-[42px] rounded-[4px] bg-[#EE4D2D] hover:bg-[#E04324] active:bg-[#D43B1D] text-white text-[14.5px] font-medium cursor-pointer transition-colors"
        >
          Fazer pedido
        </button>
      </div>

      {/* Seller Message Modal */}
      {messageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[400px] bg-white rounded-[8px] p-4 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[15px] font-medium text-[#222222]">
                Mensagem para o vendedor
              </h3>
              <button
                type="button"
                onClick={() => setMessageModalOpen(false)}
                className="text-[#757575] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <textarea
              rows={3}
              value={draftMsg}
              onChange={(e) => setDraftMsg(e.target.value)}
              placeholder="Ex: Enviar em embalagem discreta..."
              className="w-full border border-[#DCDCDC] rounded-[4px] p-2.5 text-[13.5px] focus:outline-none focus:border-[#EE4D2D]"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMessageModalOpen(false)}
                className="px-4 py-1.5 text-[13px] text-[#555555] border border-[#DCDCDC] rounded-[3px] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeSellerMessage(draftMsg.trim());
                  setMessageModalOpen(false);
                }}
                className="px-4 py-1.5 text-[13px] text-white bg-[#EE4D2D] rounded-[3px] cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipping Options Modal */}
      {shippingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-[480px] bg-white rounded-t-[10px] p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFEFEF]">
              <h3 className="text-[15px] font-medium text-[#222222]">Opção de Envio</h3>
              <button
                type="button"
                onClick={() => setShippingModalOpen(false)}
                className="text-[#757575] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-3 space-y-2.5">
              {[
                {
                  id: 'standard' as const,
                  title: 'Entrega Padrão',
                  price: PRODUCT_INFO.shippingPrice,
                  eta: PRODUCT_INFO.shippingEstimate,
                },
                {
                  id: 'express' as const,
                  title: 'Entrega Expressa',
                  price: 18.9,
                  eta: 'Chega em 2 dias úteis',
                },
              ].map((opt) => {
                const active = shippingType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChangeShippingType(opt.id);
                      setShippingModalOpen(false);
                    }}
                    className={`w-full rounded-[6px] border p-3 text-left flex items-center justify-between cursor-pointer ${
                      active ? 'border-[#26AA99] bg-[#F7FCFB]' : 'border-[#E5E5E5] bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[#222222]">{opt.title}</div>
                      <div className="text-[12px] text-[#666666] mt-0.5">{opt.eta}</div>
                    </div>
                    <div className="text-[14px] font-medium text-[#EE4D2D] tabular-nums">
                      R${formatBRL(opt.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {couponModalScope && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-[480px] bg-white rounded-t-[10px] p-4 shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFEFEF]">
              <h3 className="text-[15px] font-medium text-[#222222]">
                {couponModalScope === 'store' ? 'Cupons da Loja' : 'Cupons de Desconto Shopee'}
              </h3>
              <button
                type="button"
                onClick={() => setCouponModalScope(null)}
                className="text-[#757575] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Code Input */}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={couponCodeInput}
                onChange={(e) => setCouponCodeInput(e.target.value)}
                placeholder="Digite o código do cupom"
                className="flex-1 border border-[#DCDCDC] rounded-[3px] px-3 py-2 text-[13px] uppercase focus:outline-none focus:border-[#EE4D2D]"
              />
              <button
                type="button"
                onClick={handleCouponCodeSubmit}
                className="px-4 py-2 bg-[#EE4D2D] text-white text-[13px] font-medium rounded-[3px] cursor-pointer"
              >
                Aplicar
              </button>
            </div>
            {couponError && <p className="mt-1.5 text-[12px] text-[#E0352B]">{couponError}</p>}

            <div className="mt-4 space-y-2.5">
              {AVAILABLE_COUPONS.filter((c) => c.scope === couponModalScope).map((coupon) => {
                const selected =
                  couponModalScope === 'store'
                    ? storeCoupon?.code === coupon.code
                    : platformCoupon?.code === coupon.code;
                const eligible = discountedProductsTotal >= coupon.minSpend;
                return (
                  <div
                    key={coupon.code}
                    className={`border rounded-[6px] p-3 flex items-center justify-between gap-3 ${
                      selected ? 'border-[#EE4D2D] bg-[#FFF5F2]' : 'border-[#E5E5E5] bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#222222]">
                        {coupon.title}{' '}
                        <span className="text-[11px] font-mono text-[#EE4D2D] ml-1">
                          [{coupon.code}]
                        </span>
                      </div>
                      <div className="text-[12px] text-[#666666] mt-0.5">{coupon.description}</div>
                      {!eligible && (
                        <div className="text-[11px] text-[#E0352B] mt-0.5">
                          Pedido mínimo de R${formatBRL(coupon.minSpend)}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!eligible}
                      onClick={() => {
                        if (couponModalScope === 'store') {
                          onApplyStoreCoupon(selected ? null : coupon);
                        } else {
                          onApplyPlatformCoupon(selected ? null : coupon);
                        }
                        setCouponModalScope(null);
                      }}
                      className={`px-3 py-1.5 rounded-[3px] text-[12px] font-medium shrink-0 ${
                        !eligible
                          ? 'bg-[#EAEAEA] text-[#999999] cursor-not-allowed'
                          : selected
                          ? 'border border-[#EE4D2D] text-[#EE4D2D] bg-white cursor-pointer'
                          : 'bg-[#EE4D2D] text-white cursor-pointer'
                      }`}
                    >
                      {selected ? 'Remover' : 'Usar'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
