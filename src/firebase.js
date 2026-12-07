
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBc-B6qIxVXjJGmclevFgTKcGSFVxpdwj0",
  authDomain: "study-planner-96b24.firebaseapp.com",
  projectId: "study-planner-96b24",
  storageBucket: "study-planner-96b24.firebasestorage.app",
  messagingSenderId: "386816816510",
  appId: "1:386816816510:web:99808c8c8c927ad6f22f2f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
