import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDnYUxs2f5ATKTtvGi0n5CQjffklmU2EJs",
  authDomain: "resize-image-admin.firebaseapp.com",
  projectId: "resize-image-admin",
  storageBucket: "resize-image-admin.firebasestorage.app",
  messagingSenderId: "790359046261",
  appId: "1:790359046261:web:d08a06a809f9c287a8e03c",
  measurementId: "G-6H5L1SKM1D"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export async function logActivity(collectionName, payload) {
  try {
    await addDoc(collection(db, collectionName), {
      ...payload,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.error("Firestore log error:", err);
  }
}

export {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
};
