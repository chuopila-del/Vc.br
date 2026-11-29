import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { PRODUCT_INFO } from '../data/productData';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { Address, CartItem, CreditCard, Review } from '../types';

export interface PersistedOrder {
  id: string;
  orderNumber: string;
  userId: string;
  productId: string;
  itemsSummary: string;
  totalQty: number;
  shippingType: 'standard' | 'express';
  shippingCost: number;
  discountTotal: number;
  totalAmount: number;
  paymentMethod: 'card';
  cardBrand: CreditCard['brand'];
  cardLast4: string;
  addressFullName: string;
  addressSummary: string;
  sellerMessage: string;
  status: 'confirmado' | 'enviado' | 'entregue' | 'cancelado';
  createdAt?: Timestamp | null;
}

const cleanStr = (val: string, max: number) => val.trim().slice(0, max);

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = cleanStr(user.displayName || user.email?.split('@')[0] || 'Cliente', 100);
    const photoURL = cleanStr(user.photoURL || '', 500);

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        photoURL,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserAddresses(
  userId: string,
  onData: (addresses: Address[]) => void
): () => void {
  const path = `users/${userId}/addresses`;
  const q = query(collection(db, 'users', userId, 'addresses'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list: Address[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          fullName: String(data.fullName || ''),
          phone: String(data.phone || ''),
          cep: String(data.cep || ''),
          stateCity: String(data.stateCity || ''),
          neighborhood: String(data.neighborhood || ''),
          street: String(data.street || ''),
          number: String(data.number || ''),
          noNumber: Boolean(data.noNumber),
          complement: String(data.complement || ''),
          reference: String(data.reference || ''),
          saveAs: data.saveAs === 'Comercial' ? 'Comercial' : 'Residencial',
          isDefault: Boolean(data.isDefault),
          deliveryHours: String(data.deliveryHours || ''),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveUserAddress(
  userId: string,
  addrData: Omit<Address, 'id'>
): Promise<string> {
  const addressId = `addr_${Date.now()}`;
  const path = `users/${userId}/addresses/${addressId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'addresses', addressId), {
      id: addressId,
      userId,
      fullName: cleanStr(addrData.fullName, 120),
      phone: cleanStr(addrData.phone, 30),
      cep: cleanStr(addrData.cep, 12),
      stateCity: cleanStr(addrData.stateCity, 120),
      neighborhood: cleanStr(addrData.neighborhood, 120),
      street: cleanStr(addrData.street, 200),
      number: cleanStr(addrData.number, 20),
      noNumber: Boolean(addrData.noNumber),
      complement: cleanStr(addrData.complement || '', 150),
      reference: cleanStr(addrData.reference || '', 150),
      saveAs: addrData.saveAs === 'Comercial' ? 'Comercial' : 'Residencial',
      isDefault: Boolean(addrData.isDefault),
      deliveryHours: cleanStr(addrData.deliveryHours || '', 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return addressId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserCards(
  userId: string,
  onData: (cards: CreditCard[]) => void
): () => void {
  const path = `users/${userId}/cards`;
  const q = query(collection(db, 'users', userId, 'cards'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list: CreditCard[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          brand: (data.brand || 'VISA') as CreditCard['brand'],
          last4: String(data.last4 || '0000'),
          holderName: String(data.holderName || ''),
          expiry: String(data.expiry || ''),
          cpf: '***.***.***-**',
          billingCep: String(data.billingCep || ''),
          billingState: String(data.billingState || ''),
          billingCity: String(data.billingCity || ''),
          billingStreet: String(data.billingStreet || ''),
          billingNumber: String(data.billingNumber || ''),
          billingComplement: String(data.billingComplement || ''),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveUserCard(
  userId: string,
  cardData: Omit<CreditCard, 'id'>
): Promise<string> {
  const cardId = `card_${Date.now()}`;
  const path = `users/${userId}/cards/${cardId}`;
  const last4 = cardData.last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  const expiry = /^\d{2}\/\d{2}$/.test(cardData.expiry) ? cardData.expiry : '12/30';

  try {
    await setDoc(doc(db, 'users', userId, 'cards', cardId), {
      id: cardId,
      userId,
      brand: cardData.brand,
      last4,
      holderName: cleanStr(cardData.holderName, 120),
      expiry,
      billingCep: cleanStr(cardData.billingCep, 12),
      billingState: cleanStr(cardData.billingState, 60),
      billingCity: cleanStr(cardData.billingCity, 100),
      billingStreet: cleanStr(cardData.billingStreet, 200),
      billingNumber: cleanStr(cardData.billingNumber, 20),
      billingComplement: cleanStr(cardData.billingComplement || '', 150),
      createdAt: serverTimestamp(),
    });
    return cardId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserCart(
  userId: string,
  onData: (items: CartItem[]) => void
): () => void {
  const path = `users/${userId}/cart`;
  const q = query(collection(db, 'users', userId, 'cart'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list: CartItem[] = snap.docs
        .map((d) => {
          const data = d.data();
          const vId = data.variationId === '120' ? '120' : '60';
          return {
            variationId: vId as '60' | '120',
            quantity: Math.max(1, Math.min(99, Number(data.quantity || 1))),
            selected: Boolean(data.selected),
          };
        })
        .filter((item) => item.quantity >= 1);
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function upsertUserCartItem(userId: string, item: CartItem): Promise<void> {
  const path = `users/${userId}/cart/${item.variationId}`;
  const ref = doc(db, 'users', userId, 'cart', item.variationId);
  try {
    const snap = await getDoc(ref);
    const qty = Math.max(1, Math.min(99, Math.round(item.quantity)));
    if (!snap.exists()) {
      await setDoc(ref, {
        variationId: item.variationId,
        userId,
        quantity: qty,
        selected: Boolean(item.selected),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        quantity: qty,
        selected: Boolean(item.selected),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeUserCartItem(
  userId: string,
  variationId: '60' | '120'
): Promise<void> {
  const path = `users/${userId}/cart/${variationId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'cart', variationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserFavorite(
  userId: string,
  onData: (fav: boolean) => void
): () => void {
  const path = `users/${userId}/favorites/${PRODUCT_INFO.id}`;
  return onSnapshot(
    doc(db, 'users', userId, 'favorites', PRODUCT_INFO.id),
    (snap) => {
      onData(snap.exists());
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function setUserFavorite(userId: string, isFav: boolean): Promise<void> {
  const path = `users/${userId}/favorites/${PRODUCT_INFO.id}`;
  const ref = doc(db, 'users', userId, 'favorites', PRODUCT_INFO.id);
  try {
    if (isFav) {
      await setDoc(ref, {
        productId: PRODUCT_INFO.id,
        userId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserOrders(
  userId: string,
  onData: (orders: PersistedOrder[]) => void
): () => void {
  const path = 'orders';
  const q = query(collection(db, 'orders'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list: PersistedOrder[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            orderNumber: String(data.orderNumber || ''),
            userId: String(data.userId || ''),
            productId: String(data.productId || PRODUCT_INFO.id),
            itemsSummary: String(data.itemsSummary || ''),
            totalQty: Number(data.totalQty || 1),
            shippingType: (data.shippingType === 'express' ? 'express' : 'standard') as
              | 'standard'
              | 'express',
            shippingCost: Number(data.shippingCost || 0),
            discountTotal: Number(data.discountTotal || 0),
            totalAmount: Number(data.totalAmount || 0),
            paymentMethod: 'card' as const,
            cardBrand: (data.cardBrand || 'VISA') as CreditCard['brand'],
            cardLast4: String(data.cardLast4 || '0000'),
            addressFullName: String(data.addressFullName || ''),
            addressSummary: String(data.addressSummary || ''),
            sellerMessage: String(data.sellerMessage || ''),
            status: (data.status || 'confirmado') as PersistedOrder['status'],
            createdAt: data.createdAt || null,
          };
        })
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createOrderInDb(
  userId: string,
  payload: Omit<PersistedOrder, 'id' | 'userId' | 'status' | 'createdAt'>
): Promise<string> {
  const orderId = `ord_${Date.now()}`;
  const path = `orders/${orderId}`;
  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderNumber: cleanStr(payload.orderNumber, 16),
      userId,
      productId: cleanStr(payload.productId, 64),
      itemsSummary: cleanStr(payload.itemsSummary, 300),
      totalQty: Math.max(1, Math.min(99, Math.round(payload.totalQty))),
      shippingType: payload.shippingType,
      shippingCost: Number(payload.shippingCost.toFixed(2)),
      discountTotal: Number(payload.discountTotal.toFixed(2)),
      totalAmount: Number(payload.totalAmount.toFixed(2)),
      paymentMethod: 'card',
      cardBrand: payload.cardBrand,
      cardLast4: payload.cardLast4.replace(/\D/g, '').slice(-4).padStart(4, '0'),
      addressFullName: cleanStr(payload.addressFullName, 120),
      addressSummary: cleanStr(payload.addressSummary, 300),
      sellerMessage: cleanStr(payload.sellerMessage || '', 300),
      status: 'confirmado',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function cancelOrderInDb(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelado',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribePublicReviews(onData: (reviews: Review[]) => void): () => void {
  const path = 'reviews';
  const q = query(collection(db, 'reviews'), where('productId', '==', PRODUCT_INFO.id));
  return onSnapshot(
    q,
    (snap) => {
      const sortedDocs = [...snap.docs].sort((a, b) => {
        const ta = (a.data().createdAt as Timestamp | undefined)?.toMillis?.() ?? 0;
        const tb = (b.data().createdAt as Timestamp | undefined)?.toMillis?.() ?? 0;
        return tb - ta;
      });
      const list: Review[] = sortedDocs.map((d) => {
        const data = d.data();
        const author = String(data.author || 'Cliente');
        const ts = data.createdAt as Timestamp | undefined;
        const dateStr = ts?.toDate
          ? ts.toDate().toLocaleDateString('pt-BR')
          : new Date().toLocaleDateString('pt-BR');
        return {
          id: String(data.id || d.id),
          author,
          initial: author.charAt(0).toUpperCase(),
          avatarColor: '#26AA99',
          rating: Math.max(1, Math.min(5, Number(data.rating || 5))),
          variation:
            data.variation === '120 Cápsulas (Com desconto)'
              ? '120 Cápsulas (Com desconto)'
              : '60 Cápsulas',
          comment: String(data.comment || ''),
          media: [],
          date: dateStr,
          helpfulCount: 0,
          tags: ['Resultados Rápidos'],
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createReviewInDb(
  userId: string,
  author: string,
  rating: number,
  variation: '60 Cápsulas' | '120 Cápsulas (Com desconto)',
  comment: string
): Promise<string> {
  const reviewId = `rev_${Date.now()}`;
  const path = `reviews/${reviewId}`;
  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      id: reviewId,
      userId,
      productId: PRODUCT_INFO.id,
      author: cleanStr(author || 'Cliente', 80),
      rating: Math.max(1, Math.min(5, Math.round(rating))),
      variation,
      comment: cleanStr(comment, 600),
      createdAt: serverTimestamp(),
    });
    return reviewId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
