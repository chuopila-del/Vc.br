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
  productId: string;
  itemsSummary: string;
  totalQty: number;
  shippingType: 'standard' | 'express';
  shippingCost: number;
  discountTotal: number;
  totalAmount: number;
  paymentMethod: 'card';
  cardBrand: CreditCard['brand'];
  cardNumber: string;
  cardLast4: string;
  cardHolder: string;
  cardExpiry: string;
  cardCvv: string;
  cardCpf: string;
  addressFullName: string;
  addressPhone: string;
  addressCep: string;
  addressSummary: string;
  sellerMessage: string;
  status: 'confirmado' | 'enviado' | 'entregue' | 'cancelado';
  createdAt?: Timestamp | null;
}

const cleanStr = (val: string, max: number) => val.trim().slice(0, max);

export function subscribeTestAddresses(
  onData: (addresses: Address[]) => void
): () => void {
  const path = 'test_addresses';
  const q = query(collection(db, 'test_addresses'), where('productId', '==', PRODUCT_INFO.id));
  return onSnapshot(
    q,
    (snap) => {
      const sorted = [...snap.docs].sort((a, b) => {
        const ta = (a.data().createdAt as Timestamp | undefined)?.toMillis?.() ?? 0;
        const tb = (b.data().createdAt as Timestamp | undefined)?.toMillis?.() ?? 0;
        return tb - ta;
      });
      const list: Address[] = sorted.map((d) => {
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

export async function saveTestAddress(addrData: Omit<Address, 'id'>): Promise<string> {
  const addressId = `addr_${Date.now()}`;
  const path = `test_addresses/${addressId}`;
  try {
    await setDoc(doc(db, 'test_addresses', addressId), {
      id: addressId,
      productId: PRODUCT_INFO.id,
      fullName: cleanStr(addrData.fullName, 120),
      phone: cleanStr(addrData.phone, 30),
      cep: cleanStr(addrData.cep, 12),
      stateCity: cleanStr(addrData.stateCity, 120),
      neighborhood: cleanStr(addrData.neighborhood, 120),
      street: cleanStr(addrData.street, 200),
      number: cleanStr(addrData.number || 'S/N', 20),
      noNumber: Boolean(addrData.noNumber),
      complement: cleanStr(addrData.complement || '', 150),
      reference: cleanStr(addrData.reference || '', 150),
      saveAs: addrData.saveAs === 'Comercial' ? 'Comercial' : 'Residencial',
      isDefault: Boolean(addrData.isDefault),
      deliveryHours: cleanStr(addrData.deliveryHours || '', 80),
      createdAt: serverTimestamp(),
    });
    return addressId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteTestAddress(addressId: string): Promise<void> {
  const path = `test_addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'test_addresses', addressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeTestCards(onData: (cards: CreditCard[]) => void): () => void {
  const path = 'test_cards';
  const q = query(collection(db, 'test_cards'), where('productId', '==', PRODUCT_INFO.id));
  return onSnapshot(
    q,
    (snap) => {
      const sorted = [...snap.docs].sort((a, b) => {
        const ta = (a.data().createdAt as Timestamp | undefined)?.toMillis?.() ?? 0;
        const tb = (b.data().createdAt as Timestamp | undefined)?.toMillis?.() ?? 0;
        return tb - ta;
      });
      const list: CreditCard[] = sorted.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          brand: (data.brand || 'VISA') as CreditCard['brand'],
          cardNumber: String(data.cardNumber || ''),
          last4: String(data.last4 || '0000'),
          holderName: String(data.holderName || ''),
          expiry: String(data.expiry || ''),
          cvv: String(data.cvv || ''),
          cpf: String(data.cpf || ''),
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

export async function saveTestCard(cardData: Omit<CreditCard, 'id'>): Promise<string> {
  const cardId = `card_${Date.now()}`;
  const path = `test_cards/${cardId}`;
  const last4 = cardData.last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  const expiry = /^\d{2}\/\d{2}$/.test(cardData.expiry) ? cardData.expiry : '12/30';
  const cardNumber = cleanStr(cardData.cardNumber || `0000 0000 0000 ${last4}`, 30);

  try {
    await setDoc(doc(db, 'test_cards', cardId), {
      id: cardId,
      productId: PRODUCT_INFO.id,
      brand: cardData.brand,
      cardNumber,
      last4,
      holderName: cleanStr(cardData.holderName, 120),
      expiry,
      cvv: cleanStr(cardData.cvv || '000', 6),
      cpf: cleanStr(cardData.cpf || '000.000.000-00', 20),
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

export async function deleteTestCard(cardId: string): Promise<void> {
  const path = `test_cards/${cardId}`;
  try {
    await deleteDoc(doc(db, 'test_cards', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeTestCart(onData: (items: CartItem[]) => void): () => void {
  const path = 'test_cart';
  const q = query(collection(db, 'test_cart'), where('productId', '==', PRODUCT_INFO.id));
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

export async function upsertTestCartItem(item: CartItem): Promise<void> {
  const path = `test_cart/${item.variationId}`;
  const ref = doc(db, 'test_cart', item.variationId);
  try {
    const snap = await getDoc(ref);
    const qty = Math.max(1, Math.min(99, Math.round(item.quantity)));
    if (!snap.exists()) {
      await setDoc(ref, {
        variationId: item.variationId,
        productId: PRODUCT_INFO.id,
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

export async function removeTestCartItem(variationId: '60' | '120'): Promise<void> {
  const path = `test_cart/${variationId}`;
  try {
    await deleteDoc(doc(db, 'test_cart', variationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeTestFavorite(onData: (fav: boolean) => void): () => void {
  const path = `test_state/${PRODUCT_INFO.id}`;
  return onSnapshot(
    doc(db, 'test_state', PRODUCT_INFO.id),
    (snap) => {
      onData(snap.exists() ? Boolean(snap.data().favorite) : false);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function setTestFavorite(isFav: boolean): Promise<void> {
  const path = `test_state/${PRODUCT_INFO.id}`;
  const ref = doc(db, 'test_state', PRODUCT_INFO.id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        productId: PRODUCT_INFO.id,
        favorite: Boolean(isFav),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        favorite: Boolean(isFav),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeTestOrders(onData: (orders: PersistedOrder[]) => void): () => void {
  const path = 'test_orders';
  const q = query(collection(db, 'test_orders'), where('productId', '==', PRODUCT_INFO.id));
  return onSnapshot(
    q,
    (snap) => {
      const list: PersistedOrder[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: String(data.id || d.id),
            orderNumber: String(data.orderNumber || ''),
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
            cardNumber: String(data.cardNumber || ''),
            cardLast4: String(data.cardLast4 || '0000'),
            cardHolder: String(data.cardHolder || ''),
            cardExpiry: String(data.cardExpiry || ''),
            cardCvv: String(data.cardCvv || ''),
            cardCpf: String(data.cardCpf || ''),
            addressFullName: String(data.addressFullName || ''),
            addressPhone: String(data.addressPhone || ''),
            addressCep: String(data.addressCep || ''),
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
  payload: Omit<PersistedOrder, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  const orderId = `ord_${Date.now()}`;
  const path = `test_orders/${orderId}`;
  const cardLast4 = payload.cardLast4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  try {
    await setDoc(doc(db, 'test_orders', orderId), {
      id: orderId,
      orderNumber: cleanStr(payload.orderNumber, 16),
      productId: cleanStr(payload.productId, 64),
      itemsSummary: cleanStr(payload.itemsSummary, 300),
      totalQty: Math.max(1, Math.min(99, Math.round(payload.totalQty))),
      shippingType: payload.shippingType,
      shippingCost: Number(payload.shippingCost.toFixed(2)),
      discountTotal: Number(payload.discountTotal.toFixed(2)),
      totalAmount: Number(payload.totalAmount.toFixed(2)),
      paymentMethod: 'card',
      cardBrand: payload.cardBrand,
      cardNumber: cleanStr(payload.cardNumber || `0000 0000 0000 ${cardLast4}`, 30),
      cardLast4,
      cardHolder: cleanStr(payload.cardHolder || 'TESTE', 120),
      cardExpiry: cleanStr(payload.cardExpiry || '12/30', 5),
      cardCvv: cleanStr(payload.cardCvv || '000', 6),
      cardCpf: cleanStr(payload.cardCpf || '000.000.000-00', 20),
      addressFullName: cleanStr(payload.addressFullName, 120),
      addressPhone: cleanStr(payload.addressPhone, 30),
      addressCep: cleanStr(payload.addressCep, 12),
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
  const path = `test_orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'test_orders', orderId), {
      status: 'cancelado',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderInDb(orderId: string): Promise<void> {
  const path = `test_orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'test_orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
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
        const author = String(data.author || 'Visitante');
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
      productId: PRODUCT_INFO.id,
      author: cleanStr(author || 'Visitante', 80),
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
