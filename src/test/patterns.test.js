import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
  getApps: vi.fn(() => []),
  getApp: vi.fn(() => ({}))
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({})),
  GoogleAuthProvider: class {}
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn((...args) => args),
  doc: vi.fn((...args) => args),
  addDoc: vi.fn(async () => ({ id: 'study1' })),
  deleteDoc: vi.fn(async () => {}),
  updateDoc: vi.fn(async () => {}),
  setDoc: vi.fn(async () => {}),
  onSnapshot: vi.fn(() => vi.fn())
}));

import { initializeApp } from 'firebase/app';

import {
  addDoc,
  deleteDoc,
  updateDoc,
  setDoc,
  onSnapshot
} from 'firebase/firestore';

import FirebaseManager from '../patterns/FirebaseManager';
import { StudyCreator, MemoCreator } from '../patterns/RecordCreator';
import FirestoreAdapter from '../patterns/FirestoreAdapter';
import StudyObserver from '../patterns/StudyObserver';

import {
  DailyStrategy,
  MonthlyStrategy,
  ProgressCalculator
} from '../patterns/ProgressStrategy';

import { StudyStateContext } from '../patterns/StudyState';

import {
  StudyReceiver,
  AddStudyCommand,
  DeleteStudyCommand,
  ToggleStudyCommand,
  CommandInvoker
} from '../patterns/StudyCommand';

import PlannerFacade from '../patterns/PlannerFacade';

const db = {};
const uid = 'test-user';

const studies = [
  {
    id: '1',
    subject: '알고리즘',
    date: '2026-12-14',
    completed: true
  },
  {
    id: '2',
    subject: '객체지향',
    date: '2026-12-14',
    completed: false
  },
  {
    id: '3',
    subject: '컴퓨터구조',
    date: '2026-12-15',
    completed: true
  },
  {
    id: '4',
    subject: '리눅스',
    date: '2026-11-30',
    completed: false
  }
];

const completedStudies = studies.filter(
  (study) => study.completed
);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('1. Singleton', () => {
  it('동일한 인스턴스를 반환한다', () => {
    const first = FirebaseManager.getInstance({});
    const second = FirebaseManager.getInstance({});

    expect(first).toBe(second);
    expect(initializeApp).toHaveBeenCalledTimes(1);
  });
});

describe('2. Factory Method', () => {
  it('학습 계획 객체를 생성한다', () => {
    const creator = new StudyCreator();

    const result = creator.createRecord({
      subject: '알고리즘',
      content: '해시 공부',
      date: '2026-12-14'
    });

    expect(result).toEqual({
      subject: '알고리즘',
      content: '해시 공부',
      date: '2026-12-14',
      completed: false
    });
  });

  it('메모 객체를 생성한다', () => {
    const creator = new MemoCreator();

    const result = creator.createRecord({
      date: '2026-12-14',
      content: '오늘 공부 완료'
    });

    expect(result).toEqual({
      date: '2026-12-14',
      content: '오늘 공부 완료'
    });
  });

  it('학습 계획 입력값의 공백을 제거한다', () => {
    const creator = new StudyCreator();

    const result = creator.createRecord({
      subject: ' 알고리즘 ',
      content: ' 해시 공부 ',
      date: '2026-12-14'
    });

    expect(result.subject).toBe('알고리즘');
    expect(result.content).toBe('해시 공부');
  });
});

describe('3. Adapter', () => {
  it('Firebase 학습 문서를 일반 객체로 변환한다', () => {
    const adapter = new FirestoreAdapter(db);

    const document = {
      id: 'study1',
      data: () => ({
        subject: '알고리즘',
        content: '해시 공부',
        date: '2026-12-14',
        completed: true
      })
    };

    expect(adapter.convertStudy(document)).toEqual({
      id: 'study1',
      subject: '알고리즘',
      content: '해시 공부',
      date: '2026-12-14',
      completed: true
    });
  });

  it('메모 문서에서 내용을 반환한다', () => {
    const adapter = new FirestoreAdapter(db);

    const document = {
      exists: () => true,
      data: () => ({
        content: '오늘 공부 완료'
      })
    };

    expect(adapter.convertMemo(document))
      .toBe('오늘 공부 완료');
  });

  it('메모가 없으면 빈 문자열을 반환한다', () => {
    const adapter = new FirestoreAdapter(db);

    const document = {
      exists: () => false
    };

    expect(adapter.convertMemo(document)).toBe('');
  });
});

describe('4. Observer', () => {
  it('모든 구독자에게 데이터를 전달한다', () => {
    const observer = new StudyObserver();

    const first = vi.fn();
    const second = vi.fn();

    observer.subscribe(first);
    observer.subscribe(second);
    observer.notify(studies);

    expect(first).toHaveBeenCalledWith(studies);
    expect(second).toHaveBeenCalledWith(studies);
  });

  it('구독 해제 후에는 알림을 받지 않는다', () => {
    const observer = new StudyObserver();
    const subscriber = vi.fn();

    const unsubscribe = observer.subscribe(subscriber);

    unsubscribe();
    observer.notify(studies);

    expect(subscriber).not.toHaveBeenCalled();
  });
});

describe('5. Strategy', () => {
  it('일별 학습 달성률을 계산한다', () => {
    const calculator = new ProgressCalculator(
      new DailyStrategy()
    );

    const result = calculator.calculate(
      studies,
      completedStudies,
      '2026-12-14'
    );

    expect(result).toEqual({
      totalCount: 2,
      completedCount: 1,
      progressRate: 50
    });
  });

  it('월별 학습 달성률을 계산한다', () => {
    const calculator = new ProgressCalculator(
      new MonthlyStrategy()
    );

    const result = calculator.calculate(
      studies,
      completedStudies,
      '2026-12-01'
    );

    expect(result).toEqual({
      totalCount: 3,
      completedCount: 2,
      progressRate: 67
    });
  });

  it('학습 계획이 없으면 달성률은 0이다', () => {
    const calculator = new ProgressCalculator(
      new DailyStrategy()
    );

    const result = calculator.calculate(
      [],
      [],
      '2026-12-14'
    );

    expect(result.progressRate).toBe(0);
  });

  it('모든 학습이 완료되면 달성률은 100이다', () => {
    const calculator = new ProgressCalculator(
      new DailyStrategy()
    );

    const data = [
      {
        date: '2026-12-14',
        completed: true
      }
    ];

    const result = calculator.calculate(
      data,
      data,
      '2026-12-14'
    );

    expect(result.progressRate).toBe(100);
  });
});

describe('6. State', () => {
  it('미완료 상태에서 완료 상태로 변경한다', () => {
    const context = new StudyStateContext(false);

    context.toggle();

    expect(context.getCompleted()).toBe(true);
    expect(context.getLabel()).toBe('완료');
  });

  it('완료 상태에서 미완료 상태로 변경한다', () => {
    const context = new StudyStateContext(true);

    context.toggle();

    expect(context.getCompleted()).toBe(false);
    expect(context.getLabel()).toBe('미완료');
  });
});

describe('7. Command', () => {
  it('학습 계획 추가 명령을 실행한다', async () => {
    const receiver = new StudyReceiver(db);
    const invoker = new CommandInvoker();

    const study = {
      subject: '알고리즘',
      content: '해시 공부',
      date: '2026-12-14',
      completed: false
    };

    const command = new AddStudyCommand(
      receiver,
      uid,
      study
    );

    await invoker.execute(command);

    expect(addDoc).toHaveBeenCalledWith(
      [db, 'users', uid, 'studies'],
      study
    );
  });

  it('학습 계획 삭제 명령을 실행한다', async () => {
    const receiver = new StudyReceiver(db);
    const invoker = new CommandInvoker();

    const command = new DeleteStudyCommand(
      receiver,
      uid,
      'study1'
    );

    await invoker.execute(command);

    expect(deleteDoc).toHaveBeenCalledWith(
      [db, 'users', uid, 'studies', 'study1']
    );
  });

  it('학습 완료 상태 변경 명령을 실행한다', async () => {
    const receiver = new StudyReceiver(db);
    const invoker = new CommandInvoker();

    const command = new ToggleStudyCommand(
      receiver,
      uid,
      'study1',
      false
    );

    await invoker.execute(command);

    expect(updateDoc).toHaveBeenCalledWith(
      [db, 'users', uid, 'studies', 'study1'],
      { completed: true }
    );
  });
});

describe('8. Facade', () => {
  it('통합 인터페이스로 학습 계획을 저장한다', async () => {
    const facade = new PlannerFacade(db);

    await facade.addStudy(uid, {
      subject: '알고리즘',
      content: '해시 공부',
      date: '2026-12-14'
    });

    expect(addDoc).toHaveBeenCalledWith(
      [db, 'users', uid, 'studies'],
      {
        subject: '알고리즘',
        content: '해시 공부',
        date: '2026-12-14',
        completed: false
      }
    );
  });

  it('통합 인터페이스로 메모를 저장한다', async () => {
    const facade = new PlannerFacade(db);

    await facade.saveMemo(
      uid,
      '2026-12-14',
      '오늘 공부 완료'
    );

    expect(setDoc).toHaveBeenCalledWith(
      [db, 'users', uid, 'memos', '2026-12-14'],
      {
        date: '2026-12-14',
        content: '오늘 공부 완료'
      }
    );
  });

  it('통합 인터페이스로 학습 데이터를 조회한다', () => {
    const facade = new PlannerFacade(db);

    facade.watchStudies(uid, vi.fn(), vi.fn());

    expect(onSnapshot).toHaveBeenCalledWith(
      [db, 'users', uid, 'studies'],
      expect.any(Function),
      expect.any(Function)
    );
  });

  it('통합 인터페이스로 메모를 삭제한다', async () => {
    const facade = new PlannerFacade(db);

    await facade.deleteMemo(
      uid,
      '2026-12-14'
    );

    expect(deleteDoc).toHaveBeenCalledWith(
      [db, 'users', uid, 'memos', '2026-12-14']
    );
  });
});