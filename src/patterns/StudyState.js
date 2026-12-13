class PendingState {
  toggle(context) {
    context.setState(new CompletedState());
  }

  getCompleted() {
    return false;
  }

  getLabel() {
    return '미완료';
  }
}

class CompletedState {
  toggle(context) {
    context.setState(new PendingState());
  }

  getCompleted() {
    return true;
  }

  getLabel() {
    return '완료';
  }
}

class StudyStateContext {
  constructor(completed) {
    this.state = completed
      ? new CompletedState()
      : new PendingState();
  }

  setState(state) {
    this.state = state;
  }

  toggle() {
    this.state.toggle(this);
  }

  getCompleted() {
    return this.state.getCompleted();
  }

  getLabel() {
    return this.state.getLabel();
  }
}

export {
  PendingState,
  CompletedState,
  StudyStateContext
};