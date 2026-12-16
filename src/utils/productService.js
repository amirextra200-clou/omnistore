import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../services/firebase';

const productsCollection = collection(db, 'products');

export const fetchProductsFromDB = async () => {
  const querySnapshot = await getDocs(productsCollection);
  return querySnapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
};

export const addProductToDB = async (newProduct) => {
  const { id, ...productData } = newProduct;
  const docRef = await addDoc(productsCollection, productData);
  return { id: docRef.id, ...productData };
};

export const deleteProductFromDB = async (id) => {
  await deleteDoc(doc(db, 'products', id));
};