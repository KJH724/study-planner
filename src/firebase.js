import FirebaseManager from './patterns/FirebaseManager';

const firebaseConfig = {
  apiKey: "AIzaSyBc-B6qIxVXjJGmclevFgTKcGSFVxpdwj0",
  authDomain: "study-planner-96b24.firebaseapp.com",
  projectId: "study-planner-96b24",
  storageBucket: "study-planner-96b24.firebasestorage.app",
  messagingSenderId: "386816816510",
  appId: "1:386816816510:web:99808c8c8c927ad6f22f2f"
};

const firebase = FirebaseManager.getInstance(firebaseConfig);

export const db = firebase.db;
export const auth = firebase.auth;
export const provider = firebase.provider;
