import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard as CreditCardIcon,
  Database,
  MapPin,
  Package,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { formatBRL } from '../data/productData';
import { PersistedOrder } from '../services/firestoreService';
import { Address, CreditCard } from '../types';

interface OrdersModalProps {
  open: boolean;
  orders: PersistedOrder[];
  addresses: Address[];
  cards: CreditCard[];
  onCancelOrder: (orderId: string) => void;
  onDeleteOrder: (orderId: string) => void;
  onDeleteAddress: (addressId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onClose: () => void;
}

export const OrdersModal: React.FC<OrdersModalProps> = ({
  open,
  orders,
  addresses,
  cards,
  onCancelOrder,
  onDeleteOrder,
  onDeleteAddress,
  onDeleteCard,
  onClose,
}) => {
  const [tab, setTab] = useState<'orders' | 'addresses' | 'cards'>('orders');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-[480px] max-h-[86vh] bg-[#F5F5F5] rounded-t-[10px] overflow-hidden z-10 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-white px-4 py-3.5 border-b border-[#EFEFEF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[#EE4D2D]" />
            <div>
              <h3 className="text-[15.5px] font-medium text-[#222222] leading-tight">
                Pedidos e Dados Salvos
              </h3>
              <p className="text-[11px] text-[#757575]">
                Banco Firebase G.C.BR · Visualização 100% completa (sem login)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#757575] cursor-pointer"
            aria-label="Fechar dados salvos"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="bg-white border-b border-[#EFEFEF] grid grid-cols-3 text-[12.5px] font-medium">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              tab === 'orders'
                ? 'border-[#EE4D2D] text-[#EE4D2D]'
                : 'border-transparent text-[#666666]'
            }`}
          >
            Pedidos ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('addresses')}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              tab === 'addresses'
                ? 'border-[#EE4D2D] text-[#EE4D2D]'
                : 'border-transparent text-[#666666]'
            }`}
          >
            Endereços ({addresses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('cards')}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              tab === 'cards'
                ? 'border-[#EE4D2D] text-[#EE4D2D]'
                : 'border-transparent text-[#666666]'
            }`}
          >
            Cartões ({cards.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {tab === 'orders' &&
            (orders.length === 0 ? (
              <div className="bg-white rounded-[8px] p-8 text-center text-[#757575] text-[13.5px]">
                <Package className="w-8 h-8 text-[#CCCCCC] mx-auto mb-2" />
                Nenhum pedido salvo ainda. Finalize uma compra para ver todos os dados aqui.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-[8px] p-3.5 shadow-xs space-y-2.5 border border-[#EFEFEF]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[#222222] tabular-nums">
                      Pedido #{order.orderNumber}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        order.status === 'cancelado'
                          ? 'bg-[#FFF2F0] text-[#CF1322]'
                          : 'bg-[#ECFBF4] text-[#2CA876]'
                      }`}
                    >
                      {order.status === 'cancelado' ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      <span className="capitalize">{order.status}</span>
                    </span>
                  </div>

                  <div className="text-[12.5px] text-[#333333] font-medium">
                    {order.itemsSummary}
                  </div>

                  {/* Full Order Details Block */}
                  <div className="bg-[#FAFAFA] border border-[#EFEFEF] rounded-[6px] p-2.5 space-y-1.5 text-[12px] text-[#444444]">
                    <div>
                      <span className="font-semibold text-[#222222]">Destinatário:</span>{' '}
                      {order.addressFullName} · Tel: {order.addressPhone}
                    </div>
                    <div>
                      <span className="font-semibold text-[#222222]">CEP:</span> {order.addressCep}
                    </div>
                    <div>
                      <span className="font-semibold text-[#222222]">Endereço:</span>{' '}
                      {order.addressSummary}
                    </div>
                    {order.sellerMessage && (
                      <div>
                        <span className="font-semibold text-[#222222]">Mensagem:</span>{' '}
                        {order.sellerMessage}
                      </div>
                    )}
                    <div className="pt-1 border-t border-[#EAEAEA] space-y-0.5 tabular-nums">
                      <div>
                        <span className="font-semibold text-[#222222]">Cartão ({order.cardBrand}):</span>{' '}
                        {order.cardNumber || `•••• ${order.cardLast4}`}
                      </div>
                      <div>
                        <span className="font-semibold text-[#222222]">Titular:</span>{' '}
                        {order.cardHolder} · <span className="font-semibold">Val:</span>{' '}
                        {order.cardExpiry} · <span className="font-semibold">CVV:</span>{' '}
                        {order.cardCvv}
                      </div>
                      <div>
                        <span className="font-semibold text-[#222222]">CPF:</span> {order.cardCpf}
                      </div>
                    </div>
                    <div className="pt-1 border-t border-[#EAEAEA] flex flex-wrap gap-x-3 gap-y-0.5 tabular-nums">
                      <span>
                        <span className="font-semibold">Frete ({order.shippingType}):</span> R$
                        {formatBRL(order.shippingCost)}
                      </span>
                      {order.discountTotal > 0 && (
                        <span>
                          <span className="font-semibold">Desconto:</span> -R$
                          {formatBRL(order.discountTotal)}
                        </span>
                      )}
                      <span className="font-semibold text-[#EE4D2D]">
                        Total: R${formatBRL(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-end gap-4">
                    {order.status === 'confirmado' && (
                      <button
                        type="button"
                        onClick={() => onCancelOrder(order.id)}
                        className="text-[12px] text-[#757575] hover:text-[#EE4D2D] underline cursor-pointer"
                      >
                        Cancelar pedido
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteOrder(order.id)}
                      className="inline-flex items-center gap-1 text-[12px] text-[#CF1322] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              ))
            ))}

          {tab === 'addresses' &&
            (addresses.length === 0 ? (
              <div className="bg-white rounded-[8px] p-8 text-center text-[#757575] text-[13.5px]">
                <MapPin className="w-8 h-8 text-[#CCCCCC] mx-auto mb-2" />
                Nenhum endereço salvo ainda.
              </div>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-white rounded-[8px] p-3.5 shadow-xs space-y-1.5 border border-[#EFEFEF] text-[12.5px] text-[#333333]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-[#222222]">
                      {addr.fullName} · {addr.phone}
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#FFF5F2] text-[#EE4D2D] text-[11px] font-medium">
                      {addr.saveAs}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Rua:</span> {addr.street},{' '}
                    {addr.noNumber ? 'S/N' : addr.number}
                  </div>
                  <div>
                    <span className="font-medium">Bairro / Cidade:</span> {addr.neighborhood} —{' '}
                    {addr.stateCity}
                  </div>
                  <div className="tabular-nums">
                    <span className="font-medium">CEP:</span> {addr.cep}
                  </div>
                  {addr.complement && (
                    <div>
                      <span className="font-medium">Complemento:</span> {addr.complement}
                    </div>
                  )}
                  {addr.reference && (
                    <div>
                      <span className="font-medium">Referência:</span> {addr.reference}
                    </div>
                  )}
                  {addr.deliveryHours && (
                    <div>
                      <span className="font-medium">Horário:</span> {addr.deliveryHours}
                    </div>
                  )}
                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[11px] text-[#757575]">
                      {addr.isDefault ? 'Endereço Padrão' : 'Endereço Secundário'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteAddress(addr.id)}
                      className="inline-flex items-center gap-1 text-[12px] text-[#CF1322] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              ))
            ))}

          {tab === 'cards' &&
            (cards.length === 0 ? (
              <div className="bg-white rounded-[8px] p-8 text-center text-[#757575] text-[13.5px]">
                <CreditCardIcon className="w-8 h-8 text-[#CCCCCC] mx-auto mb-2" />
                Nenhum cartão salvo ainda.
              </div>
            ) : (
              cards.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-[8px] p-3.5 shadow-xs space-y-1.5 border border-[#EFEFEF] text-[12.5px] text-[#333333]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#222222] tabular-nums">
                      {card.brand} · {card.cardNumber || `•••• ${card.last4}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteCard(card.id)}
                      className="inline-flex items-center gap-1 text-[12px] text-[#CF1322] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Excluir</span>
                    </button>
                  </div>
                  <div className="tabular-nums">
                    <span className="font-medium">Validade:</span> {card.expiry} ·{' '}
                    <span className="font-medium">CVV:</span> {card.cvv || '—'}
                  </div>
                  <div>
                    <span className="font-medium">Titular:</span> {card.holderName}
                  </div>
                  <div className="tabular-nums">
                    <span className="font-medium">CPF:</span> {card.cpf}
                  </div>
                  <div className="pt-1 border-t border-[#F2F2F2] text-[12px] text-[#555555]">
                    <span className="font-medium text-[#333333]">Cobrança:</span>{' '}
                    {card.billingStreet}, {card.billingNumber}
                    {card.billingComplement ? ` (${card.billingComplement})` : ''} —{' '}
                    {card.billingCity}/{card.billingState} · CEP {card.billingCep}
                  </div>
                </div>
              ))
            ))}
        </div>
      </div>
    </div>
  );
};
