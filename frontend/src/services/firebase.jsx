// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app"; 
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey:import.meta.env.VITE__FIREBASE__API__KEY ,
  authDomain: import.meta.env.VITE__FIREBASE__AUTH__DOMAIN,
  projectId: import.meta.env.VITE__FIREBASE__PROJECT__ID,
  appId: import.meta.env.VITE__FIREBASE__APP__ID,
  /* storageBucket: "smart-school-connect-229ad.firebasestorage.app",
  messagingSenderId: "637161060811",
  measurementId: "G-5SN0E8Q8JV" */
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app)
