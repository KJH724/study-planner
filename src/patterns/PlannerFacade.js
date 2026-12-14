import {
  setDoc,
  deleteDoc,
  doc
} from 'firebase/firestore';
import {
  StudyCreator,
  MemoCreator
} from './RecordCreator';
import FirestoreAdapter from './FirestoreAdapter';
import {
  StudyReceiver,
  AddStudyCommand,
  DeleteStudyCommand,
  ToggleStudyCommand,
  CommandInvoker
} from './StudyCommand';

class PlannerFacade {
  constructor(db) {
    this.db = db;
    this.studyCreator = new StudyCreator();
    this.memoCreator = new MemoCreator();
    this.adapter = new FirestoreAdapter(db);
    this.receiver = new StudyReceiver(db);
    this.invoker = new CommandInvoker();
  }

  watchStudies(uid, onData, onError) {
    return this.adapter.watchStudies(
      uid,
      onData,
      onError
    );
  }

  watchMemo(uid, date, onData, onError) {
    return this.adapter.watchMemo(
      uid,
      date,
      onData,
      onError
    );
  }

  addStudy(uid, data) {
    const study = this.studyCreator.createRecord(data);

    const command = new AddStudyCommand(
      this.receiver,
      uid,
      study
    );

    return this.invoker.execute(command);
  }

  deleteStudy(uid, id) {
    const command = new DeleteStudyCommand(
      this.receiver,
      uid,
      id
    );

    return this.invoker.execute(command);
  }

  toggleStudy(uid, id, completed) {
    const command = new ToggleStudyCommand(
      this.receiver,
      uid,
      id,
      completed
    );

    return this.invoker.execute(command);
  }

  saveMemo(uid, date, content) {
    const memo = this.memoCreator.createRecord({
      date: date,
      content: content
    });

    return setDoc(
      doc(this.db, 'users', uid, 'memos', date),
      memo
    );
  }

  deleteMemo(uid, date) {
    return deleteDoc(
      doc(this.db, 'users', uid, 'memos', date)
    );
  }
}

export default PlannerFacade;