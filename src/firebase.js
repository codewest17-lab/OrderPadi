import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyChqOb9y5s5l0Dp6kKsQ7lImvrTAzc5LA8",
  authDomain: "orderpadi-734c6.firebaseapp.com",
  projectId: "orderpadi-734c6",
  storageBucket: "orderpadi-734c6.firebasestorage.app",
  messagingSenderId: "485559411197",
  appId: "1:485559411197:web:2bf6bfc7339522c3d47994",
  measurementId: "G-ZPTHZD1QSE"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);