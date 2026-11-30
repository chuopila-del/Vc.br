import React, { useState } from 'react';
import { ArrowLeft, Check, CreditCard as CreditCardIcon, HelpCircle, Plus, ShieldCheck, X } from 'lucide-react';
import { Address, CreditCard } from '../types';

interface CardSelectorModalProps {
  open: boolean;
  cards: CreditCard[];
  selectedCardId: string | null;
  onSelectCard: (id: string) => void;
  onOpenAddCard: () => void;
  onConfirm: () => void;
  onClose: () => void;
}

export const CardSelectorModal: React.FC<CardSelectorModalProps> = ({
  open,
  cards,
  selectedCardId,
  onSelectCard,
  onOpenAddCard,
  onConfirm,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-[480px] bg-white rounded-t-[10px] overflow-hidden shadow-2xl z-10 min-h-[420px] flex flex-col">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#EFEFEF] flex items-center justify-between">
          <div className="w-7" />
          <h2 className="text-[16px] font-normal text-[#222222]">Cartão de crédito</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-7 h-7 rounded-full border border-[#EE4D2D] text-[#EE4D2D] flex items-center justify-center hover:bg-[#FFF5F2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {cards.map((card) => {
            const active = card.id === selectedCardId;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card.id)}
                className={`w-full p-3.5 rounded-[4px] border flex items-center justify-between text-left cursor-pointer ${
                  active ? 'border-[#EE4D2D] bg-[#FFF5F2]' : 'border-[#E5E5E5] bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCardIcon className="w-5 h-5 text-[#1E73BE]" />
                  <div>
                    <div className="text-[14px] font-medium text-[#222222] tabular-nums">
                      {card.brand} · {card.cardNumber || `•••• ${card.last4}`}
                    </div>
                    <div className="text-[12px] text-[#757575] tabular-nums">
                      {card.holderName} · Val {card.expiry} · CVV {card.cvv || '***'} · CPF {card.cpf}
                    </div>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                    active ? 'border-[#EE4D2D] bg-[#EE4D2D]' : 'border-[#CCCCCC]'
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenAddCard}
            className="w-full py-3.5 flex items-center gap-3 text-left text-[15px] text-[#333333] hover:bg-[#FAFAFA] rounded px-1 cursor-pointer"
          >
            <span className="w-7 h-7 border border-dashed border-[#BDBDBD] rounded-[2px] flex items-center justify-center text-[#888888]">
              <Plus className="w-4 h-4" />
            </span>
            <span>Inserir novo cartão de crédito</span>
          </button>
        </div>

        {/* Bottom Enviar CTA */}
        <div className="p-3 border-t border-[#F0F0F0] bg-white">
          <button
            type="button"
            disabled={!selectedCardId}
            onClick={onConfirm}
            className={`w-full h-[44px] rounded-[3px] text-[15px] font-medium text-white transition-colors ${
              selectedCardId
                ? 'bg-[#EE4D2D] hover:bg-[#E04324] cursor-pointer'
                : 'bg-[#EE4D2D]/60 cursor-not-allowed'
            }`}
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
};

interface AddCreditCardViewProps {
  shippingAddress: Address | null;
  onSaveCard: (card: Omit<CreditCard, 'id'>) => void;
  onBack: () => void;
}

export const AddCreditCardView: React.FC<AddCreditCardViewProps> = ({
  shippingAddress,
  onSaveCard,
  onBack,
}) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [holderName, setHolderName] = useState('');
  const [cpf, setCpf] = useState('');
  const [billingCep, setBillingCep] = useState(shippingAddress?.cep || '');
  const [billingState, setBillingState] = useState(
    shippingAddress?.stateCity.split('-')[0]?.trim() || ''
  );
  const [billingCity, setBillingCity] = useState(
    shippingAddress?.stateCity.split('-')[1]?.trim() || ''
  );
  const [billingStreet, setBillingStreet] = useState(shippingAddress?.street || '');
  const [billingNumber, setBillingNumber] = useState(shippingAddress?.number || '');
  const [billingComplement, setBillingComplement] = useState(shippingAddress?.complement || '');
  const [showCvvTip, setShowCvvTip] = useState(false);

  const digits = cardNumber.replace(/\D/g, '');
  const detectBrand = (): CreditCard['brand'] => {
    if (digits.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
    if (/^3[47]/.test(digits)) return 'AMEX';
    if (/^(4011|4312|4389|4514|4576|5041|5066|5090|6277|6362|6363|650|6516|6550)/.test(digits))
      return 'Elo';
    if (/^6011|^65/.test(digits)) return 'Discover';
    return 'VISA';
  };

  const formatCardNumber = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 16);
    return clean.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    if (clean.length <= 2) return clean;
    return `${clean.slice(0, 2)}/${clean.slice(2)}`;
  };

  const formatCpf = (val: string) => {
    const c = val.replace(/\D/g, '').slice(0, 11);
    if (c.length <= 3) return c;
    if (c.length <= 6) return `${c.slice(0, 3)}.${c.slice(3)}`;
    if (c.length <= 9) return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6)}`;
    return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}`;
  };

  const handleBillingCep = async (val: string) => {
    const d = val.replace(/\D/g, '').slice(0, 8);
    setBillingCep(d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d);
    if (d.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${d}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setBillingState(data.uf || '');
          setBillingCity(data.localidade || '');
          if (data.logradouro) setBillingStreet(data.logradouro);
        }
      } catch {
        // Offline safe
      }
    }
  };

  const isValid =
    digits.length >= 13 &&
    expiry.length === 5 &&
    cvv.length >= 3 &&
    holderName.trim().length >= 3 &&
    cpf.replace(/\D/g, '').length === 11 &&
    billingCep.replace(/\D/g, '').length === 8 &&
    billingState.trim().length >= 2 &&
    billingCity.trim().length >= 2 &&
    billingStreet.trim().length >= 2 &&
    billingNumber.trim().length >= 1;

  const activeBrand = digits.length > 0 ? detectBrand() : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSaveCard({
      brand: detectBrand(),
      cardNumber: cardNumber.trim(),
      last4: digits.slice(-4),
      holderName: holderName.trim().toUpperCase(),
      expiry,
      cvv: cvv.trim(),
      cpf: cpf.trim(),
      billingCep,
      billingState,
      billingCity,
      billingStreet,
      billingNumber,
      billingComplement,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="min-h-screen bg-white pb-20">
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
        <h1 className="text-[18px] font-normal text-[#222222]">
          Adicionar Cartão de Crédito
        </h1>
      </header>

      {/* Green Security Banner */}
      <div className="bg-[#ECFBF4] px-4 py-3.5 flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-[#2CA876] shrink-0 mt-0.5" />
        <div>
          <div className="text-[14px] font-medium text-[#2CA876] leading-snug">
            Os detalhes do seu cartão estão protegidos.
          </div>
          <p className="mt-1 text-[12.5px] text-[#555555] leading-relaxed">
            Temos uma parceria com a Maree para garantir que os dados do seu cartão sejam mantidos
            em segurança. A Shopee não terá acesso às informações do seu cartão.
          </p>
        </div>
      </div>

      {/* Card Information */}
      <div className="p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-medium text-[#222222] leading-tight">
            Informações do Cartão
          </h2>

          {/* Brand Logos */}
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-tight select-none">
            <span className={activeBrand === 'VISA' ? 'text-[#1A1F71]' : 'text-[#8C8C8C]'}>
              VISA
            </span>
            <span className="inline-flex items-center">
              <span
                className={`w-3.5 h-3.5 rounded-full ${
                  activeBrand === 'Mastercard' ? 'bg-[#EB001B]' : 'bg-[#666666]'
                }`}
              />
              <span
                className={`w-3.5 h-3.5 rounded-full -ml-1.5 opacity-80 ${
                  activeBrand === 'Mastercard' ? 'bg-[#F79E1B]' : 'bg-[#A8A8A8]'
                }`}
              />
            </span>
            <span
              className={`text-[7.5px] leading-[1.05] text-center ${
                activeBrand === 'AMEX' ? 'text-[#006FCF]' : 'text-[#757575]'
              }`}
            >
              AMERICAN
              <br />
              EXPRESS
            </span>
            <span className={activeBrand === 'Elo' ? 'text-[#00A4E0]' : 'text-[#8C8C8C]'}>
              elo
            </span>
            <span className={activeBrand === 'Discover' ? 'text-[#FF6000]' : 'text-[#757575]'}>
              DISCOVER
            </span>
          </div>
        </div>

        <input
          type="text"
          inputMode="numeric"
          value={cardNumber}
          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
          placeholder="Número do Cartão"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D] tabular-nums"
        />

        <div className="grid grid-cols-[1fr_112px] gap-3">
          <input
            type="text"
            inputMode="numeric"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            placeholder="Data de Validade (MM/AA)"
            className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D] tabular-nums"
          />

          <div className="relative">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="CVV"
              className="w-full h-[46px] pl-3.5 pr-8 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D] tabular-nums"
            />
            <button
              type="button"
              onClick={() => setShowCvvTip((p) => !p)}
              aria-label="O que é CVV?"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#555555] cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showCvvTip && (
          <div className="text-[12px] text-[#666666] bg-[#F7F7F7] px-3 py-2 rounded">
            O CVV é o código de segurança de 3 dígitos (ou 4 na Amex) localizado no verso do seu
            cartão.
          </div>
        )}

        <input
          type="text"
          value={holderName}
          onChange={(e) => setHolderName(e.target.value)}
          placeholder="Nome no Cartão"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D]"
        />

        <input
          type="text"
          inputMode="numeric"
          value={cpf}
          onChange={(e) => setCpf(formatCpf(e.target.value))}
          placeholder="CPF"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D] tabular-nums"
        />
      </div>

      <div className="h-2 bg-[#F5F5F5]" />

      {/* Billing Address */}
      <div className="p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-medium text-[#222222]">Endereço de Cobrança</h2>
          {shippingAddress && (
            <button
              type="button"
              onClick={() => {
                setBillingCep(shippingAddress.cep);
                const parts = shippingAddress.stateCity.split('-');
                setBillingState((parts[0] || '').trim());
                setBillingCity((parts[1] || '').trim());
                setBillingStreet(shippingAddress.street);
                setBillingNumber(shippingAddress.number);
                setBillingComplement(shippingAddress.complement);
              }}
              className="text-[12px] text-[#EE4D2D] hover:underline cursor-pointer"
            >
              Usar endereço de entrega
            </button>
          )}
        </div>

        <input
          type="text"
          inputMode="numeric"
          value={billingCep}
          onChange={(e) => handleBillingCep(e.target.value)}
          placeholder="CEP"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D] tabular-nums"
        />

        <input
          type="text"
          value={billingState}
          onChange={(e) => setBillingState(e.target.value)}
          placeholder="Estado"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D]"
        />

        <input
          type="text"
          value={billingCity}
          onChange={(e) => setBillingCity(e.target.value)}
          placeholder="Cidade"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D]"
        />

        <input
          type="text"
          value={billingStreet}
          onChange={(e) => setBillingStreet(e.target.value)}
          placeholder="Rua / Avenida"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D]"
        />

        <input
          type="text"
          value={billingNumber}
          onChange={(e) => setBillingNumber(e.target.value)}
          placeholder="Número"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D]"
        />

        <input
          type="text"
          value={billingComplement}
          onChange={(e) => setBillingComplement(e.target.value)}
          placeholder="Complemento (apto., bloco, etc.)"
          className="w-full h-[46px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#EE4D2D]"
        />
      </div>

      {/* Bottom Fixed Enviar Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-[#EAEAEA] p-3 z-30">
        <button
          type="submit"
          disabled={!isValid}
          className={`w-full h-[44px] rounded-[3px] text-[15px] font-medium transition-colors ${
            isValid
              ? 'bg-[#EE4D2D] hover:bg-[#E04324] text-white cursor-pointer'
              : 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
          }`}
        >
          Enviar
        </button>
      </div>
    </form>
  );
};
