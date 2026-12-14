import {
  addDoc,
  collection,
  deleteDoc,
  updateDoc,
  doc
} from 'firebase/firestore';
import { StudyStateContext } from './StudyState';

class StudyReceiver {
  constructor(db) {
    this.db = db;
  }

  add(uid, study) {
    return addDoc(
      collection(this.db, 'users', uid, 'studies'),
      study
    );
  }

  remove(uid, id) {
    return deleteDoc(
      doc(this.db, 'users', uid, 'studies', id)
    );
  }

  toggle(uid, id, completed) {
    const context = new StudyStateContext(completed);

    context.toggle();

    return updateDoc(
      doc(this.db, 'users', uid, 'studies', id),
      {
        completed: context.getCompleted()
      }
    );
  }
}

class AddStudyCommand {
  constructor(receiver, uid, study) {
    this.receiver = receiver;
    this.uid = uid;
    this.study = study;
  }

  execute() {
    return this.receiver.add(this.uid, this.study);
  }
}

class DeleteStudyCommand {
  constructor(receiver, uid, id) {
    this.receiver = receiver;
    this.uid = uid;
    this.id = id;
  }

  execute() {
    return this.receiver.remove(this.uid, this.id);
  }
}

class ToggleStudyCommand {
  constructor(receiver, uid, id, completed) {
    this.receiver = receiver;
    this.uid = uid;
    this.id = id;
    this.completed = completed;
  }

  execute() {
    return this.receiver.toggle(
      this.uid,
      this.id,
      this.completed
    );
  }
}

class CommandInvoker {
  execute(command) {
    return command.execute();
  }
}

export {
  StudyReceiver,
  AddStudyCommand,
  DeleteStudyCommand,
  ToggleStudyCommand,
  CommandInvoker
};