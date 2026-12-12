import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

class FirebaseManager {
  static #instance = null;

  constructor(config) {
    if (FirebaseManager.#instance) {
      return FirebaseManager.#instance;
    }

    this.app = getApps().length === 0
      ? initializeApp(config)
      : getApp();

    this.db = getFirestore(this.app);
    this.auth = getAuth(this.app);
    this.provider = new GoogleAuthProvider();

    FirebaseManager.#instance = this;
  }

  static getInstance(config) {
    if (!FirebaseManager.#instance) {
      FirebaseManager.#instance = new FirebaseManager(config);
    }

    return FirebaseManager.#instance;
  }
}

export default FirebaseManager;