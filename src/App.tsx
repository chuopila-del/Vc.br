import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { LogIn, LogOut, Package, ShoppingBag, ShoppingCart } from 'lucide-react';
import { AddressListView, NewAddressView } from './components/AddressViews';
import { CartView } from './components/CartView';
import { CheckoutPage } from './components/CheckoutPage';
import { AddCreditCardView, CardSelectorModal } from './components/CreditCardViews';
import {
  InfoSheet,
  MediaLightbox,
  OrderSuccessView,
  SellerChatDrawer,
} from './components/ModalsAndSheets';
import { OrdersModal } from './components/OrdersModal';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ReviewsPage } from './components/ReviewsPage';
import { VariationSheet } from './components/VariationSheet';
import { GALLERY_SLIDES, PRODUCT_INFO, VARIATIONS } from './data/productData';
import { signInWithGoogle, signOutUser, subscribeAuth } from './firebase';
import {
  PersistedOrder,
  cancelOrderInDb,
  createOrderInDb,
  createReviewInDb,
  ensureUserProfile,
  removeUserCartItem,
  saveUserAddress,
  saveUserCard,
  setUserFavorite,
  subscribePublicReviews,
  subscribeUserAddresses,
  subscribeUserCards,
  subscribeUserCart,
  subscribeUserFavorite,
  subscribeUserOrders,
  upsertUserCartItem,
} from './services/firestoreService';
import { Address, AppView, CartItem, Coupon, CreditCard, Review, ReviewMedia } from './types';

export default function App() {
  const [view, setView] = useState<AppView>('pdp');
  const [showBanner, setShowBanner] = useState(true);

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Selected product variation on PDP
  const [selectedVariationId, setSelectedVariationId] = useState<'60' | '120' | null>(null);
  const [favorite, setFavorite] = useState(false);

  // Variation bottom sheet state
  const [variationSheetOpen, setVariationSheetOpen] = useState(false);
  const [variationSheetMode, setVariationSheetMode] = useState<'buy' | 'cart'>('buy');
  const [sheetQuantity, setSheetQuantity] = useState(1);

  // Cart items
  const [cartItems, setCartItems] = useState<CartItem[]>([
    { variationId: '60', quantity: 2, selected: true },
  ]);

  // Direct buy-now items when user taps Compre Agora -> COMPRE AGORA
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([
    { variationId: '60', quantity: 1, selected: true },
  ]);

  // Reviews interactive state
  const [reviewsInitialTag, setReviewsInitialTag] = useState('');
  const [likedReviews, setLikedReviews] = useState<Record<string, boolean>>({});
  const [dbReviews, setDbReviews] = useState<Review[]>([]);

  // Addresses, Cards & Orders
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [orders, setOrders] = useState<PersistedOrder[]>([]);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);

  // Checkout options
  const [paymentMethod, setPaymentMethod] = useState<'card'>('card');
  const [storeCoupon, setStoreCoupon] = useState<Coupon | null>(null);
  const [platformCoupon, setPlatformCoupon] = useState<Coupon | null>(null);
  const [sellerMessage, setSellerMessage] = useState('');
  const [shippingType, setShippingType] = useState<'standard' | 'express'>('standard');
  const [lastOrder, setLastOrder] = useState<{
    orderNumber: string;
    paymentMethod: 'card';
    totalAmount: number;
    address: Address;
  } | null>(null);

  // Drawers & Lightbox
  const [chatOpen, setChatOpen] = useState(false);
  const [infoSheet, setInfoSheet] = useState<'specs' | 'shipping' | 'installments' | 'store' | null>(
    null
  );
  const [lightbox, setLightbox] = useState<{
    open: boolean;
    items: { url: string; type: 'image' | 'video'; caption?: string; duration?: string }[];
    index: number;
    title?: string;
  }>({ open: false, items: [], index: 0 });
  const [globalToast, setGlobalToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setGlobalToast(msg);
    setTimeout(() => setGlobalToast(null), 2600);
  };

  // Subscribe to Auth & Public Reviews
  useEffect(() => {
    const unsubAuth = subscribeAuth((u) => {
      setUser(u);
      setAuthReady(true);
    });
    const unsubReviews = subscribePublicReviews((list) => {
      setDbReviews(list);
    });
    return () => {
      unsubAuth();
      unsubReviews();
    };
  }, []);

  // Subscribe to user-scoped Firestore collections when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const unsubs: (() => void)[] = [];

    ensureUserProfile(user)
      .then(() => {
        if (!active) return;
        unsubs.push(
          subscribeUserAddresses(user.uid, (list) => {
            setAddresses(list);
            setSelectedAddressId((prev) =>
              prev && list.some((a) => a.id === prev)
                ? prev
                : list.find((a) => a.isDefault)?.id || list[0]?.id || null
            );
          }),
          subscribeUserCards(user.uid, (list) => {
            setCards(list);
            setSelectedCardId((prev) =>
              prev && list.some((c) => c.id === prev) ? prev : list[0]?.id || null
            );
          }),
          subscribeUserCart(user.uid, (list) => {
            if (list.length > 0) {
              setCartItems(list);
            }
          }),
          subscribeUserFavorite(user.uid, (fav) => {
            setFavorite(fav);
          }),
          subscribeUserOrders(user.uid, (list) => {
            setOrders(list);
          })
        );
      })
      .catch(() => {
        // Handled by ErrorBoundary / structured logger
      });

    return () => {
      active = false;
      unsubs.forEach((u) => u());
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      triggerToast('Conectado ao banco de dados com sucesso!');
    } catch {
      triggerToast('Não foi possível concluir o login.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setOrders([]);
    triggerToast('Você saiu da sua conta.');
  };

  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || null;
  const selectedCard = cards.find((c) => c.id === selectedCardId) || null;

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenVariationSheet = (mode: 'buy' | 'cart') => {
    setVariationSheetMode(mode);
    setSheetQuantity(1);
    setVariationSheetOpen(true);
  };

  const handleConfirmVariationSheet = async () => {
    const varId = selectedVariationId || '60';
    setVariationSheetOpen(false);

    if (variationSheetMode === 'cart') {
      const existing = cartItems.find((i) => i.variationId === varId);
      const nextItem: CartItem = {
        variationId: varId,
        quantity: existing ? Math.min(99, existing.quantity + sheetQuantity) : sheetQuantity,
        selected: true,
      };
      setCartItems((prev) => {
        if (existing) {
          return prev.map((i) => (i.variationId === varId ? nextItem : i));
        }
        return [...prev, nextItem];
      });
      if (user) {
        await upsertUserCartItem(user.uid, nextItem);
      }
      triggerToast('Adicionado ao carrinho!');
    } else {
      setCheckoutItems([{ variationId: varId, quantity: sheetQuantity, selected: true }]);
      navigate('checkout');
    }
  };

  const handleToggleFavorite = async () => {
    const nextFav = !favorite;
    setFavorite(nextFav);
    if (user) {
      await setUserFavorite(user.uid, nextFav);
    }
    triggerToast(nextFav ? 'Adicionado aos favoritos!' : 'Removido dos favoritos');
  };

  const handleToggleReviewLike = (id: string) => {
    setLikedReviews((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenGalleryZoom = (idx: number) => {
    setLightbox({
      open: true,
      items: GALLERY_SLIDES.map((s) => ({
        url: s.url,
        type: s.isVideo ? 'video' : 'image',
        caption: s.alt,
      })),
      index: idx,
      title: 'Fotos do Produto',
    });
  };

  const handleOpenReviewMedia = (media: ReviewMedia[], idx: number, author: string) => {
    setLightbox({
      open: true,
      items: media.map((m) => ({
        url: m.url,
        type: m.type,
        duration: m.duration,
      })),
      index: idx,
      title: author,
    });
  };

  const handleSaveAddress = async (addrData: Omit<Address, 'id'>) => {
    if (user) {
      const newId = await saveUserAddress(user.uid, addrData);
      setSelectedAddressId(newId);
    } else {
      const newAddr: Address = { ...addrData, id: `addr-${Date.now()}` };
      setAddresses((prev) => {
        const updated = addrData.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
        return [...updated, newAddr];
      });
      setSelectedAddressId(newAddr.id);
    }
    navigate('checkout');
    triggerToast('Endereço salvo com sucesso!');
  };

  const handleSaveCard = async (cardData: Omit<CreditCard, 'id'>) => {
    if (user) {
      const newId = await saveUserCard(user.uid, cardData);
      setSelectedCardId(newId);
    } else {
      const newCard: CreditCard = { ...cardData, id: `card-${Date.now()}` };
      setCards((prev) => [...prev, newCard]);
      setSelectedCardId(newCard.id);
    }
    setPaymentMethod('card');
    navigate('checkout');
    triggerToast('Cartão adicionado com segurança!');
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress || !selectedCard) return;

    const discountedProductsTotal = checkoutItems.reduce((s, item) => {
      const v = VARIATIONS.find((x) => x.id === item.variationId);
      return s + (v ? v.price * item.quantity : 0);
    }, 0);
    const totalQty = checkoutItems.reduce((s, item) => s + item.quantity, 0);
    const itemsSummary = checkoutItems
      .map((item) => {
        const v = VARIATIONS.find((x) => x.id === item.variationId);
        return `${v?.shortLabel || item.variationId} x${item.quantity}`;
      })
      .join(', ');

    const baseShipping = shippingType === 'standard' ? PRODUCT_INFO.shippingPrice : 18.9;
    const shipDisc =
      platformCoupon?.type === 'shipping' ? Math.min(baseShipping, platformCoupon.amount) : 0;
    const storeDisc =
      storeCoupon && discountedProductsTotal >= storeCoupon.minSpend ? storeCoupon.amount : 0;
    const platDisc =
      platformCoupon?.type === 'discount' && discountedProductsTotal >= platformCoupon.minSpend
        ? platformCoupon.amount
        : 0;

    const finalShipping = Math.max(0, baseShipping - shipDisc);
    const discountTotal = shipDisc + storeDisc + platDisc;
    const totalAmount = Math.max(0, discountedProductsTotal + finalShipping - storeDisc - platDisc);
    const orderNum = `SP${Math.floor(100000 + Math.random() * 900000)}`;

    if (user) {
      await createOrderInDb(user.uid, {
        orderNumber: orderNum,
        productId: PRODUCT_INFO.id,
        itemsSummary,
        totalQty,
        shippingType,
        shippingCost: finalShipping,
        discountTotal,
        totalAmount,
        paymentMethod: 'card',
        cardBrand: selectedCard.brand,
        cardLast4: selectedCard.last4,
        addressFullName: selectedAddress.fullName,
        addressSummary: `${selectedAddress.street}, ${
          selectedAddress.noNumber ? 'S/N' : selectedAddress.number
        } - ${selectedAddress.neighborhood}, ${selectedAddress.stateCity}`,
        sellerMessage,
      });
    }

    setLastOrder({
      orderNumber: orderNum,
      paymentMethod: 'card',
      totalAmount,
      address: selectedAddress,
    });
    navigate('order_success');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Subtle Desktop Shopee Top Navigation Bar */}
      <div className="hidden md:flex bg-[#EE4D2D] text-white h-[48px] px-6 items-center justify-between sticky top-0 z-40 shadow-sm">
        <button
          type="button"
          onClick={() => navigate('pdp')}
          className="flex items-center gap-2 font-bold text-[18px] tracking-tight cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5" />
          <span>Shopee Brasil</span>
        </button>

        <div className="text-[13px] text-white/90 truncate max-w-md">
          {PRODUCT_INFO.storeName} · {PRODUCT_INFO.title}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOrdersModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium hover:bg-white/10 px-3 py-1.5 rounded cursor-pointer"
          >
            <Package className="w-4 h-4" />
            <span>Meus Pedidos</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('cart')}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium hover:bg-white/10 px-3 py-1.5 rounded cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="tabular-nums">Carrinho ({totalCartCount})</span>
          </button>

          <button
            type="button"
            onClick={user ? handleSignOut : handleSignIn}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded cursor-pointer"
          >
            {user ? <LogOut className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
            <span>{user ? user.displayName?.split(' ')[0] || 'Conta' : 'Entrar'}</span>
          </button>
        </div>
      </div>

      {/* Centered Mobile-Authentic Container */}
      <main className="mx-auto w-full max-w-[480px] min-h-screen bg-[#F5F5F5] md:shadow-[0_0_24px_rgba(0,0,0,0.08)] relative">
        {view === 'pdp' && (
          <ProductDetailPage
            selectedVariationId={selectedVariationId}
            onSelectVariation={(id) => setSelectedVariationId(id)}
            cartCount={totalCartCount}
            favorite={favorite}
            onToggleFavorite={handleToggleFavorite}
            likedReviews={likedReviews}
            onToggleReviewLike={handleToggleReviewLike}
            onOpenCart={() => navigate('cart')}
            onOpenAllReviews={(tag = '') => {
              setReviewsInitialTag(tag);
              navigate('reviews');
            }}
            onOpenVariationSheet={handleOpenVariationSheet}
            onOpenChat={() => setChatOpen(true)}
            onOpenStore={() => setInfoSheet('store')}
            onOpenSpecs={() => setInfoSheet('specs')}
            onOpenShippingInfo={() => setInfoSheet('shipping')}
            onOpenInstallments={() => setInfoSheet('installments')}
            onOpenGalleryZoom={handleOpenGalleryZoom}
            onOpenReviewMedia={handleOpenReviewMedia}
            showBanner={showBanner}
            onDismissBanner={() => setShowBanner(false)}
            user={user}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onOpenOrders={() => setOrdersModalOpen(true)}
          />
        )}

        {view === 'reviews' && (
          <ReviewsPage
            initialTag={reviewsInitialTag}
            dbReviews={dbReviews}
            user={user}
            onSignIn={handleSignIn}
            onSubmitReview={async (rating, variation, comment) => {
              if (!user) return;
              await createReviewInDb(
                user.uid,
                user.displayName || 'Cliente',
                rating,
                variation,
                comment
              );
              triggerToast('Avaliação publicada!');
            }}
            likedReviews={likedReviews}
            onToggleLike={handleToggleReviewLike}
            onOpenMedia={handleOpenReviewMedia}
            onBack={() => navigate('pdp')}
          />
        )}

        {view === 'cart' && (
          <CartView
            items={cartItems}
            onToggleItem={async (vId) => {
              const target = cartItems.find((i) => i.variationId === vId);
              if (!target) return;
              const next = { ...target, selected: !target.selected };
              setCartItems((prev) => prev.map((i) => (i.variationId === vId ? next : i)));
              if (user) await upsertUserCartItem(user.uid, next);
            }}
            onToggleAll={async () => {
              const allSel = cartItems.every((i) => i.selected);
              const nextList = cartItems.map((i) => ({ ...i, selected: !allSel }));
              setCartItems(nextList);
              if (user) {
                await Promise.all(nextList.map((item) => upsertUserCartItem(user.uid, item)));
              }
            }}
            onUpdateQty={async (vId, qty) => {
              const target = cartItems.find((i) => i.variationId === vId);
              if (!target) return;
              const next = { ...target, quantity: qty };
              setCartItems((prev) => prev.map((i) => (i.variationId === vId ? next : i)));
              if (user) await upsertUserCartItem(user.uid, next);
            }}
            onRemoveItem={async (vId) => {
              setCartItems((prev) => prev.filter((i) => i.variationId !== vId));
              if (user) await removeUserCartItem(user.uid, vId);
            }}
            onBack={() => navigate('pdp')}
            onCheckout={() => {
              const selected = cartItems.filter((i) => i.selected);
              if (selected.length > 0) {
                setCheckoutItems(selected);
                navigate('checkout');
              }
            }}
          />
        )}

        {view === 'checkout' && (
          <CheckoutPage
            items={checkoutItems}
            selectedAddress={selectedAddress}
            selectedCard={selectedCard}
            paymentMethod={paymentMethod}
            onSelectPaymentMethod={setPaymentMethod}
            onOpenAddress={() =>
              navigate(addresses.length > 0 ? 'address_list' : 'new_address')
            }
            onOpenCardModal={() => setCardModalOpen(true)}
            storeCoupon={storeCoupon}
            platformCoupon={platformCoupon}
            onApplyStoreCoupon={setStoreCoupon}
            onApplyPlatformCoupon={setPlatformCoupon}
            sellerMessage={sellerMessage}
            onChangeSellerMessage={setSellerMessage}
            shippingType={shippingType}
            onChangeShippingType={setShippingType}
            onPlaceOrder={handlePlaceOrder}
            onBack={() => navigate('pdp')}
            user={user}
            onSignIn={handleSignIn}
          />
        )}

        {view === 'address_list' && (
          <AddressListView
            addresses={addresses}
            selectedId={selectedAddressId}
            onSelect={(id) => {
              setSelectedAddressId(id);
              navigate('checkout');
            }}
            onAddNew={() => navigate('new_address')}
            onBack={() => navigate('checkout')}
          />
        )}

        {view === 'new_address' && (
          <NewAddressView
            onSave={handleSaveAddress}
            onBack={() => navigate(addresses.length > 0 ? 'address_list' : 'checkout')}
          />
        )}

        {view === 'add_card' && (
          <AddCreditCardView
            shippingAddress={selectedAddress}
            onSaveCard={handleSaveCard}
            onBack={() => navigate('checkout')}
          />
        )}

        {view === 'order_success' && lastOrder && (
          <OrderSuccessView
            orderNumber={lastOrder.orderNumber}
            paymentMethod={lastOrder.paymentMethod}
            totalAmount={lastOrder.totalAmount}
            address={lastOrder.address}
            onBackToStore={() => navigate('pdp')}
          />
        )}
      </main>

      {/* Global Modals & Sheets */}
      <VariationSheet
        open={variationSheetOpen}
        mode={variationSheetMode}
        selectedVariationId={selectedVariationId}
        quantity={sheetQuantity}
        onSelectVariation={(id) => setSelectedVariationId(id)}
        onChangeQuantity={setSheetQuantity}
        onZoomImage={(url) =>
          setLightbox({
            open: true,
            items: [{ url, type: 'image', caption: PRODUCT_INFO.title }],
            index: 0,
          })
        }
        onConfirm={handleConfirmVariationSheet}
        onClose={() => setVariationSheetOpen(false)}
      />

      <CardSelectorModal
        open={cardModalOpen}
        cards={cards}
        selectedCardId={selectedCardId}
        onSelectCard={(id) => setSelectedCardId(id)}
        onOpenAddCard={() => {
          setCardModalOpen(false);
          navigate('add_card');
        }}
        onConfirm={() => {
          setPaymentMethod('card');
          setCardModalOpen(false);
        }}
        onClose={() => setCardModalOpen(false)}
      />

      <OrdersModal
        open={ordersModalOpen}
        user={user}
        orders={orders}
        onSignIn={handleSignIn}
        onCancelOrder={async (orderId) => {
          await cancelOrderInDb(orderId);
          triggerToast('Pedido cancelado.');
        }}
        onClose={() => setOrdersModalOpen(false)}
      />

      <SellerChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} />

      <InfoSheet
        type={infoSheet}
        onClose={() => setInfoSheet(null)}
        onSelectVariation={(id) => setSelectedVariationId(id)}
      />

      <MediaLightbox
        open={lightbox.open}
        items={lightbox.items}
        index={lightbox.index}
        title={lightbox.title}
        onChangeIndex={(i) => setLightbox((prev) => ({ ...prev, index: i }))}
        onClose={() => setLightbox((prev) => ({ ...prev, open: false }))}
      />

      {globalToast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-[60] bg-black/80 text-white text-[13px] px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
          {globalToast}
        </div>
      )}
    </div>
  );
}
