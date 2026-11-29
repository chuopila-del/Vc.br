import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Send,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  X,
} from 'lucide-react';
import {
  PRODUCT_INFO,
  PRODUCT_SPECS,
  VARIATIONS,
  formatBRL,
} from '../data/productData';
import { Address } from '../types';

/* 1. Fullscreen Media Lightbox (Product Gallery or Review Media) */
interface MediaLightboxProps {
  open: boolean;
  items: { url: string; type: 'image' | 'video'; caption?: string; duration?: string }[];
  index: number;
  title?: string;
  onChangeIndex: (i: number) => void;
  onClose: () => void;
}

export const MediaLightbox: React.FC<MediaLightboxProps> = ({
  open,
  items,
  index,
  title,
  onChangeIndex,
  onClose,
}) => {
  if (!open || items.length === 0) return null;
  const current = items[index] || items[0];

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between select-none">
      <div className="h-14 px-4 flex items-center justify-between text-white">
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
          aria-label="Fechar visualizador"
        >
          <X className="w-6 h-6" />
        </button>
        <div className="text-[14px] font-medium truncate px-2">
          {title ? `${title} · ` : ''}
          <span className="tabular-nums">
            {index + 1}/{items.length}
          </span>
        </div>
        <div className="w-9" />
      </div>

      <div className="relative flex-1 flex items-center justify-center p-4 overflow-hidden">
        <img
          src={current.url}
          alt={current.caption || 'Imagem ampliada'}
          className="max-w-full max-h-[75vh] object-contain rounded"
          referrerPolicy="no-referrer"
        />

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => onChangeIndex(index === 0 ? items.length - 1 : index - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex(index === items.length - 1 ? 0 : index + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Próxima"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      <div className="pb-6 px-4 text-center text-white/80 text-[13px]">
        {current.type === 'video' ? (
          <span>Vídeo enviado pelo comprador ({current.duration || '0:12'})</span>
        ) : (
          <span>{current.caption || 'Toque nas setas para navegar'}</span>
        )}
      </div>
    </div>
  );
};

/* 2. Seller Chat Drawer ("Conversar agora") */
interface SellerChatDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const SellerChatDrawer: React.FC<SellerChatDrawerProps> = ({ open, onClose }) => {
  const [messages, setMessages] = useState<
    { from: 'seller' | 'user'; text: string; time: string }[]
  >([
    {
      from: 'seller',
      text: 'Olá! Bem-vindo à TechSmart Brasil. Como podemos ajudar com o PharmLab Hair (Minoxidil 5mg + Dutasterida 0,5mg + Biotina 10mg)?',
      time: 'Agora',
    },
  ]);
  const [input, setInput] = useState('');

  if (!open) return null;

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: 'user', text: clean, time: 'Agora' }]);
    setInput('');

    setTimeout(() => {
      let reply =
        'Obrigado pelo contato! Enviamos em até 24h úteis em embalagem 100% discreta direto do laboratório PharmLab.';
      if (clean.toLowerCase().includes('usar') || clean.toLowerCase().includes('como')) {
        reply =
          'A sugestão de uso é tomar 1 cápsula ao dia, preferencialmente junto com a sua principal refeição, ou conforme orientação médica.';
      } else if (clean.toLowerCase().includes('original')) {
        reply =
          'Sim! Produto 100% original PharmLab Manipulação com lacre de segurança e validade de 24 meses.';
      }
      setMessages((prev) => [...prev, { from: 'seller', text: reply, time: 'Agora' }]);
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-[480px] h-[78vh] bg-[#F5F5F5] rounded-t-[10px] flex flex-col overflow-hidden z-10 shadow-2xl">
        <div className="bg-white px-4 py-3 border-b border-[#EAEAEA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={PRODUCT_INFO.storeAvatar}
              alt={PRODUCT_INFO.storeName}
              className="w-9 h-9 rounded-full object-cover border border-[#EAEAEA]"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="text-[14px] font-medium text-[#222222]">
                {PRODUCT_INFO.storeName}
              </div>
              <div className="text-[11px] text-[#757575]">{PRODUCT_INFO.storeActive}</div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-[#757575] p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-[8px] px-3 py-2 text-[13px] leading-relaxed shadow-xs ${
                  m.from === 'user'
                    ? 'bg-[#FFF0EC] text-[#222222] border border-[#FFD6CC]'
                    : 'bg-white text-[#222222]'
                }`}
              >
                <div>{m.text}</div>
                <div className="text-[10px] text-[#999999] text-right mt-1">{m.time}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Questions */}
        <div className="bg-white px-3 pt-2 pb-1 border-t border-[#EEEEEE] flex gap-1.5 overflow-x-auto no-scrollbar">
          {[
            'O produto é original?',
            'Como devo usar?',
            'Qual o prazo de envio?',
          ].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="px-2.5 py-1 rounded-full border border-[#EE4D2D]/50 text-[#EE4D2D] text-[11.5px] whitespace-nowrap hover:bg-[#FFF5F2] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="bg-white p-2.5 flex items-center gap-2 border-t border-[#F2F2F2]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite sua dúvida para a loja..."
            className="flex-1 bg-[#F5F5F5] rounded-full px-3.5 py-2 text-[13px] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Enviar mensagem"
            className="w-9 h-9 rounded-full bg-[#EE4D2D] text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

/* 3. Info Bottom Sheets (Specs, Shipping, Installments, Store) */
interface InfoSheetProps {
  type: 'specs' | 'shipping' | 'installments' | 'store' | null;
  onClose: () => void;
  onSelectVariation?: (id: '60' | '120') => void;
}

export const InfoSheet: React.FC<InfoSheetProps> = ({ type, onClose, onSelectVariation }) => {
  const [following, setFollowing] = useState(false);

  if (!type) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-[480px] bg-white rounded-t-[10px] overflow-hidden z-10 shadow-2xl max-h-[82vh] flex flex-col">
        <div className="px-4 py-3.5 border-b border-[#EFEFEF] flex items-center justify-between">
          <h3 className="text-[15.5px] font-medium text-[#222222]">
            {type === 'specs' && 'Especificação do Produto'}
            {type === 'shipping' && 'Informações de Frete'}
            {type === 'installments' && 'Opções de Parcelamento'}
            {type === 'store' && PRODUCT_INFO.storeName}
          </h3>
          <button type="button" onClick={onClose} className="text-[#757575] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          {type === 'specs' && (
            <div className="divide-y divide-[#F2F2F2]">
              {PRODUCT_SPECS.map((s) => (
                <div key={s.label} className="py-2.5 flex items-start justify-between gap-4 text-[13px]">
                  <span className="text-[#888888] shrink-0">{s.label}</span>
                  <span className="text-[#222222] text-right">{s.value}</span>
                </div>
              ))}
            </div>
          )}

          {type === 'shipping' && (
            <div className="space-y-3 text-[13.5px]">
              <div className="flex items-start gap-2.5 p-3 rounded-[6px] bg-[#F7FCFB] border border-[#26AA99]/40">
                <Truck className="w-5 h-5 text-[#26AA99] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-[#26AA99]">Frete Grátis com Cupom Shopee</div>
                  <p className="text-[12.5px] text-[#555555] mt-1">
                    Use o código <strong className="text-[#222222]">FRETEGRATIS</strong> no
                    checkout para zerar o frete padrão de R$ 9,06.
                  </p>
                </div>
              </div>
              <div className="text-[#555555] space-y-1.5 text-[13px]">
                <div>• Entrega Padrão: {PRODUCT_INFO.shippingEstimate}</div>
                <div>• Postagem garantida em até 24h úteis após confirmação</div>
                <div>• Envio em embalagem discreta sem menção ao conteúdo</div>
              </div>
            </div>
          )}

          {type === 'installments' && (
            <div className="divide-y divide-[#F2F2F2] text-[13px] tabular-nums">
              {[1, 2, 3, 4, 6, 10, 12].map((n) => {
                const installmentAmount =
                  n <= 6
                    ? PRODUCT_INFO.defaultDisplayPrice / n
                    : (PRODUCT_INFO.defaultDisplayPrice * 1.2) / n;
                return (
                  <div key={n} className="py-2.5 flex items-center justify-between">
                    <span className="text-[#222222]">{n}x no Cartão de Crédito</span>
                    <span className="text-[#EE4D2D] font-medium">
                      R$ {formatBRL(installmentAmount)} {n <= 6 ? 'sem juros' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {type === 'store' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={PRODUCT_INFO.storeAvatar}
                    alt={PRODUCT_INFO.storeName}
                    className="w-12 h-12 rounded-full object-cover border border-[#EAEAEA]"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-[1px] bg-[#EE4D2D] text-white text-[10px] font-semibold rounded-[2px]">
                        Indicado
                      </span>
                      <span className="text-[14.5px] font-semibold text-[#222222]">
                        {PRODUCT_INFO.storeName}
                      </span>
                    </div>
                    <div className="text-[12px] text-[#757575] mt-0.5">
                      {PRODUCT_INFO.storeRating} Avaliação · {PRODUCT_INFO.storeProductsCount}{' '}
                      Produtos
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFollowing((p) => !p)}
                  className={`px-3.5 py-1.5 rounded-[3px] text-[12.5px] font-medium border cursor-pointer ${
                    following
                      ? 'border-[#CCCCCC] text-[#666666] bg-[#FAFAFA]'
                      : 'border-[#EE4D2D] text-[#EE4D2D] bg-white'
                  }`}
                >
                  {following ? 'Seguindo' : '+ Seguir'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {VARIATIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      if (onSelectVariation) {
                        onSelectVariation(v.id);
                      }
                      onClose();
                    }}
                    className="border border-[#EFEFEF] rounded-[4px] p-2 text-left hover:border-[#EE4D2D] cursor-pointer"
                  >
                    <img
                      src={v.image}
                      alt={v.label}
                      className="w-full aspect-square object-contain mb-1.5"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-[12px] text-[#222222] line-clamp-2 leading-snug">
                      {PRODUCT_INFO.shortTitle} ({v.label})
                    </div>
                    <div className="mt-1 text-[13px] font-semibold text-[#EE4D2D] tabular-nums">
                      R${formatBRL(v.price)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-[#F0F0F0]">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-[42px] bg-[#EE4D2D] text-white text-[14px] font-medium rounded-[3px] cursor-pointer"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. Order Success Screen (Cartão de Crédito) */
interface OrderSuccessViewProps {
  orderNumber: string;
  paymentMethod: 'card';
  totalAmount: number;
  address: Address;
  onBackToStore: () => void;
}

export const OrderSuccessView: React.FC<OrderSuccessViewProps> = ({
  orderNumber,
  totalAmount,
  address,
  onBackToStore,
}) => {
  return (
    <div className="min-h-screen bg-[#F5F5F5] pb-10">
      <header className="sticky top-0 z-30 bg-[#EE4D2D] text-white h-[50px] px-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToStore}
          className="w-9 h-9 flex items-center justify-center cursor-pointer"
          aria-label="Voltar à loja"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[17px] font-medium">Pedido Confirmado</h1>
      </header>

      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[8px] p-5 text-center shadow-xs">
          <CheckCircle2 className="w-12 h-12 text-[#26AA99] mx-auto" />
          <h2 className="mt-3 text-[18px] font-semibold text-[#222222]">
            Pedido #{orderNumber} Confirmado!
          </h2>
          <p className="mt-1.5 text-[13px] text-[#666666]">
            Pagamento aprovado no Cartão de Crédito. O vendedor {PRODUCT_INFO.storeName} está
            preparando seu pacote discreto.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 bg-[#ECFBF4] text-[#2CA876] text-[12px] rounded-full">
            <ShieldCheck className="w-4 h-4" />
            <span>Garantia Shopee protegida</span>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-[8px] p-4 shadow-xs text-[13px] space-y-2.5">
          <div className="flex items-center gap-2 font-medium text-[#222222]">
            <Store className="w-4 h-4 text-[#EE4D2D]" />
            <span>{PRODUCT_INFO.storeName}</span>
          </div>
          <div className="text-[#555555]">
            <div className="font-medium text-[#222222]">Entrega para {address.fullName}</div>
            <div>
              {address.street}, {address.noNumber ? 'S/N' : address.number} — {address.neighborhood},{' '}
              {address.stateCity}
            </div>
            <div className="text-[#26AA99] mt-1">Previsão: {PRODUCT_INFO.shippingEstimate}</div>
          </div>
          <div className="pt-2 border-t border-[#F2F2F2] flex items-center justify-between font-medium text-[#222222]">
            <span>Total pago (Cartão de Crédito)</span>
            <span className="text-[#EE4D2D] tabular-nums">R${formatBRL(totalAmount)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToStore}
          className="w-full h-[44px] bg-[#EE4D2D] text-white rounded-[4px] text-[14.5px] font-medium flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Voltar ao Produto</span>
        </button>
      </div>
    </div>
  );
};
