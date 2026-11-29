import React from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, CreditCard, LogIn, MapPin, Package, X, XCircle } from 'lucide-react';
import { formatBRL } from '../data/productData';
import { PersistedOrder } from '../services/firestoreService';

interface OrdersModalProps {
  open: boolean;
  user: User | null;
  orders: PersistedOrder[];
  onSignIn: () => void;
  onCancelOrder: (orderId: string) => void;
  onClose: () => void;
}

export const OrdersModal: React.FC<OrdersModalProps> = ({
  open,
  user,
  orders,
  onSignIn,
  onCancelOrder,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-[480px] max-h-[84vh] bg-[#F5F5F5] rounded-t-[10px] overflow-hidden z-10 shadow-2xl flex flex-col">
        <div className="bg-white px-4 py-3.5 border-b border-[#EFEFEF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#EE4D2D]" />
            <h3 className="text-[15.5px] font-medium text-[#222222]">Meus Pedidos</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#757575] cursor-pointer"
            aria-label="Fechar pedidos"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {!user ? (
            <div className="bg-white rounded-[8px] p-6 text-center space-y-3">
              <Package className="w-10 h-10 text-[#EE4D2D] mx-auto opacity-80" />
              <div className="text-[14.5px] font-medium text-[#222222]">
                Entre com Google para acompanhar seus pedidos
              </div>
              <p className="text-[12.5px] text-[#666666]">
                Seus pedidos, endereços e cartões salvos ficam sincronizados na sua conta.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#EE4D2D] text-white text-[13.5px] font-medium cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Entrar com Google</span>
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-[8px] p-8 text-center text-[#757575] text-[13.5px]">
              Você ainda não realizou nenhum pedido com esta conta.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-[8px] p-3.5 shadow-xs space-y-2 border border-[#EFEFEF]"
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

                <div className="text-[12.5px] text-[#333333]">{order.itemsSummary}</div>

                <div className="text-[12px] text-[#666666] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#EE4D2D] shrink-0 mt-0.5" />
                  <span>
                    {order.addressFullName} — {order.addressSummary}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#F2F2F2] flex items-center justify-between text-[12.5px]">
                  <span className="inline-flex items-center gap-1 text-[#666666]">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>
                      {order.cardBrand} •••• {order.cardLast4}
                    </span>
                  </span>
                  <span className="font-semibold text-[#EE4D2D] tabular-nums">
                    R${formatBRL(order.totalAmount)}
                  </span>
                </div>

                {order.status === 'confirmado' && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onCancelOrder(order.id)}
                      className="text-[12px] text-[#888888] hover:text-[#CF1322] underline cursor-pointer"
                    >
                      Cancelar pedido
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
