# Security Specification (Firestore Database `g-c-br` / G.C.BR)

## 1. Data Invariants
1. **Master Gate & Ownership**: Every sub-resource under `/users/{userId}/(addresses|cards|cart|favorites)` requires the parent `/users/{userId}` document to exist and `request.auth.uid == userId` with `email_verified == true`.
2. **No Privilege Escalation**: `/users/{userId}` can only be created with `role == 'customer'`. `role` and `uid` are immutable on update.
3. **No PAN / CVV Storage**: `/users/{userId}/cards/{cardId}` strictly enforces `hasOnly` allowed metadata fields (`last4` matching `^[0-9]{4}$`, `brand`, `holderName`, `expiry`) and rejects raw card numbers or CVVs.
4. **Order Integrity**: Orders in `/orders/{orderId}` can only be created with `status == 'confirmado'`, `paymentMethod == 'card'`, `userId == request.auth.uid`, and server timestamps (`request.time`). Orders cannot be read/listed by other users and cannot be modified once `entregue` or `cancelado`.
5. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time`.
6. **Path Variable Hardening**: Every single-document operation validates `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Create**: Creating `/users/u1` with `email_verified: false` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin**: Creating `/users/u1` with `role: "admin"` -> `PERMISSION_DENIED`.
3. **UID Spoofing**: Creating `/users/u1/addresses/a1` with `userId: "victim"` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Creating `/orders/ord1` with extra ghost field `isFree: true` -> `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Creating `/orders/ord1` with `createdAt` set to past/future client time instead of `request.time` -> `PERMISSION_DENIED`.
6. **Orphaned Subcollection Write**: Creating `/users/u1/cart/60` when `/users/u1` does not exist -> `PERMISSION_DENIED`.
7. **Raw PAN/CVV Card Poisoning**: Creating `/users/u1/cards/c1` with `last4: "4111111111111111"` or `cvv: "123"` -> `PERMISSION_DENIED`.
8. **Cross-User PII Read**: Authenticated user `u2` calling `get` or `list` on `/users/u1/addresses` -> `PERMISSION_DENIED`.
9. **Blanket Order Scraping**: Authenticated user `u2` querying `/orders` without `where('userId', '==', 'u2')` -> `PERMISSION_DENIED`.
10. **Order Total Tampering on Update**: User `u1` updating `/orders/ord1` `totalAmount` from `19.9` to `0.01` -> `PERMISSION_DENIED`.
11. **Terminal State Mutation**: User `u1` updating `/orders/ord1` after `status == 'cancelado'` or `'entregue'` -> `PERMISSION_DENIED`.
12. **Resource Exhaustion / ID Poisoning**: Creating `/reviews/<2000-char-id>` or `comment` > 600 chars -> `PERMISSION_DENIED`.
