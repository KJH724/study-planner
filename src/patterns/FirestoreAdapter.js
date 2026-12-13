import {
  collection,
  doc,
  onSnapshot
} from 'firebase/firestore';

class FirestoreAdapter {
  constructor(db) {
    this.db = db;
  }

  convertStudy(document) {
    const data = document.data();

    return {
      id: document.id,
      subject: data.subject,
      content: data.content,
      date: data.date,
      completed: data.completed === true
    };
  }

  convertMemo(document) {
    if (!document.exists()) {
      return '';
    }

    return document.data().content || '';
  }

  watchStudies(uid, onData, onError) {
    return onSnapshot(
      collection(this.db, 'users', uid, 'studies'),
      (snapshot) => {
        const studies = snapshot.docs.map(
          (document) => this.convertStudy(document)
        );

        onData(studies);
      },
      onError
    );
  }

  watchMemo(uid, date, onData, onError) {
    return onSnapshot(
      doc(this.db, 'users', uid, 'memos', date),
      (snapshot) => {
        onData(this.convertMemo(snapshot));
      },
      onError
    );
  }
}

export default FirestoreAdapter;