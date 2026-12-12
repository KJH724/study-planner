class RecordCreator {
  createRecord(data) {
    throw new Error('createRecord 메서드를 구현해야 합니다.');
  }
}

class StudyCreator extends RecordCreator {
  createRecord(data) {
    return {
      subject: data.subject.trim(),
      content: data.content.trim(),
      date: data.date,
      completed: false
    };
  }
}

class MemoCreator extends RecordCreator {
  createRecord(data) {
    return {
      date: data.date,
      content: data.content
    };
  }
}

export { StudyCreator, MemoCreator };