import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

export const placeOrderInDB = async (items, totalAmount, totalCartCount) => {
  const generatedOrderId = 'OMNI-' + Math.floor(100000 + Math.random() * 900000);

  await addDoc(collection(db, 'orders'), {
    orderId: generatedOrderId,
    items: items.map((item) => ({
      id: item.id || '',
      title: item.title || item.name || 'Product',
      price: Number(item.price) || 0,
      quantity: item.quantity || 1,
    })),
    total: Number(totalAmount),
    itemCount: totalCartCount,
    createdAt: serverTimestamp(),
  });

  return {
    orderId: generatedOrderId,
    total: totalAmount,
    itemCount: totalCartCount,
  };
};