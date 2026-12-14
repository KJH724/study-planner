import { useState, useEffect } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  deleteDoc,
  setDoc,
  doc
} from 'firebase/firestore';
import { db, auth, provider } from './firebase';
import {
  StudyCreator,
  MemoCreator
} from './patterns/RecordCreator';
import FirestoreAdapter from './patterns/FirestoreAdapter';
import StudyObserver from './patterns/StudyObserver';
import {
  DailyStrategy,
  MonthlyStrategy,
  ProgressCalculator
} from './patterns/ProgressStrategy';
import { StudyStateContext } from './patterns/StudyState';
import {
  StudyReceiver,
  AddStudyCommand,
  DeleteStudyCommand,
  ToggleStudyCommand,
  CommandInvoker
} from './patterns/StudyCommand';
import './App.css';

const studyCreator = new StudyCreator();
const memoCreator = new MemoCreator();
const adapter = new FirestoreAdapter(db);

const receiver = new StudyReceiver(db);
const invoker = new CommandInvoker();

const dailyCalculator = new ProgressCalculator(
  new DailyStrategy()
);

const monthlyCalculator = new ProgressCalculator(
  new MonthlyStrategy()
);

function App() {
  const today = new Date();

  function formatDate(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const todayDate = formatDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  async function login() {
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error(error);
      alert('로그인에 실패했습니다.');
    }
  }

  async function logout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
      alert('로그아웃에 실패했습니다.');
    }
  }

  return (
    <div className="container">

      <div className="top-menu">
        {user ? (
          <>
            <span className="user-name">
              {user.displayName || user.email}님
            </span>
            <button onClick={logout}>로그아웃</button>
          </>
        ) : (
          <button
            onClick={login}
            disabled={authLoading}
          >
            로그인
          </button>
        )}
      </div>

      <header className="header">
        <h1>My Study Planner</h1>
        <p>하루하루 쌓아가는 나의 공부 기록</p>
      </header>

      {authLoading ? (
        <section className="login-section">
          <p>로그인 상태를 확인하는 중입니다.</p>
        </section>
      ) : user ? (
        <Planner
          key={user.uid}
          user={user}
          today={today}
          todayDate={todayDate}
        />
      ) : (
        <section className="login-section">
          <h2>Welcome to My Study Planner</h2>
          <p>나만의 학습 계획과 다이어리를 작성해 보세요.</p>
          <button onClick={login}>
            Google 계정으로 로그인
          </button>
        </section>
      )}

    </div>
  );
}

function Planner({ user, today, todayDate }) {
  function formatDate(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayDate);
  const [progressMode, setProgressMode] = useState('daily');

  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(todayDate);
  const [saving, setSaving] = useState(false);

  const [studies, setStudies] = useState([]);
  const [completedStudies, setCompletedStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [memo, setMemo] = useState('');
  const [memoSaving, setMemoSaving] = useState(false);
  const [memoLoading, setMemoLoading] = useState(true);
  const [memoError, setMemoError] = useState(false);

  const selectedStudies = studies.filter(
    (study) => study.date === selectedDate
  );

  const calculator = progressMode === 'daily'
    ? dailyCalculator
    : monthlyCalculator;

  const progressDate = progressMode === 'daily'
    ? selectedDate
    : formatDate(year, month, 1);

  const {
    totalCount,
    completedCount,
    progressRate
  } = calculator.calculate(
    studies,
    completedStudies,
    progressDate
  );

  useEffect(() => {
    const studyObserver = new StudyObserver();

    const unsubscribeList = studyObserver.subscribe((data) => {
      setStudies(data);
    });

    const unsubscribeProgress = studyObserver.subscribe((data) => {
      const completed = data.filter(
        (study) => study.completed === true
      );

      setCompletedStudies(completed);
    });

    const unsubscribeFirebase = adapter.watchStudies(
      user.uid,
      (data) => {
        studyObserver.notify(data);
        setLoading(false);
        setLoadError(false);
      },
      (error) => {
        console.error(error);
        setLoading(false);
        setLoadError(true);
      }
    );

    return () => {
      unsubscribeFirebase();
      unsubscribeList();
      unsubscribeProgress();
    };
  }, [user.uid]);

  useEffect(() => {
    setMemo('');
    setMemoLoading(true);
    setMemoError(false);

    const unsubscribe = adapter.watchMemo(
      user.uid,
      selectedDate,
      (content) => {
        setMemo(content);
        setMemoLoading(false);
      },
      (error) => {
        console.error(error);
        setMemoLoading(false);
        setMemoError(true);
      }
    );

    return unsubscribe;
  }, [user.uid, selectedDate]);

  const months = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
  ];

  const weekdays = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday',
    'Thursday', 'Friday', 'Saturday'
  ];

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= lastDate; i++) {
    days.push(i);
  }

  function prevMonth() {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
    } else {
      setMonth(month - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
    } else {
      setMonth(month + 1);
    }
  }

  function selectDay(day) {
    if (day === null || memoSaving || saving) {
      return;
    }

    const newDate = formatDate(year, month, day);

    if (newDate !== selectedDate) {
      setMemoLoading(true);
    }

    setSelectedDate(newDate);
    setDate(newDate);
  }

  async function addStudyPlan() {
    if (!subject.trim() || !content.trim() || !date) {
      alert('모든 항목을 입력해 주세요!');
      return;
    }

    setSaving(true);

    try {
      const study = studyCreator.createRecord({
        subject: subject,
        content: content,
        date: date
      });

      const command = new AddStudyCommand(
        receiver,
        user.uid,
        study
      );

      await invoker.execute(command);

      const [newYear, newMonth] = date.split('-').map(Number);

      setYear(newYear);
      setMonth(newMonth - 1);

      if (date !== selectedDate) {
        setMemoLoading(true);
      }

      setSelectedDate(date);
      setSubject('');
      setContent('');

      alert('학습 계획이 저장되었습니다!');
    } catch (error) {
      console.error(error);
      alert('학습 계획 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudyPlan(id) {
    if (!window.confirm('학습 계획을 삭제하시겠습니까?')) {
      return;
    }

    try {
      const command = new DeleteStudyCommand(
        receiver,
        user.uid,
        id
      );

      await invoker.execute(command);

      alert('학습 계획이 삭제되었습니다!');
    } catch (error) {
      console.error(error);
      alert('학습 계획 삭제에 실패했습니다.');
    }
  }

  async function toggleCompleted(id, completed) {
    try {
      const command = new ToggleStudyCommand(
        receiver,
        user.uid,
        id,
        completed
      );

      await invoker.execute(command);
    } catch (error) {
      console.error(error);
      alert('완료 상태 변경에 실패했습니다.');
    }
  }

  async function saveMemo() {
    if (!memo.trim()) {
      alert('메모 내용을 입력해 주세요!');
      return;
    }

    setMemoSaving(true);

    try {
      const memoData = memoCreator.createRecord({
        date: selectedDate,
        content: memo
      });

      await setDoc(
        doc(db, 'users', user.uid, 'memos', selectedDate),
        memoData
      );

      alert('메모가 저장되었습니다!');
    } catch (error) {
      console.error(error);
      alert('메모 저장에 실패했습니다.');
    } finally {
      setMemoSaving(false);
    }
  }

  async function deleteMemo() {
    if (!window.confirm('메모를 삭제하시겠습니까?')) {
      return;
    }

    setMemoSaving(true);

    try {
      await deleteDoc(
        doc(db, 'users', user.uid, 'memos', selectedDate)
      );

      setMemo('');
      alert('메모가 삭제되었습니다!');
    } catch (error) {
      console.error(error);
      alert('메모 삭제에 실패했습니다.');
    } finally {
      setMemoSaving(false);
    }
  }

  return (
    <>

      <section className="today">
        <div>
          <h2>
            {months[today.getMonth()]} {today.getDate()}
          </h2>
          <p>{weekdays[today.getDay()]}</p>
        </div>

        <svg
          className="notebook"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 7C9 4 5 4 2 5V20C6 18 9 19 12 21C15 19 18 18 22 20V5C19 4 15 4 12 7Z" />
          <path d="M12 7V21" />
          <path d="M5 9L9 10M5 13L9 14" />
          <path d="M15 10L19 9M15 14L19 13" />
        </svg>

      </section>

      <div className="dashboard">

        <section className="calendar">

          <div className="calendar-header">
            <button onClick={prevMonth}>❮</button>
            <h3>{months[month]} {year}</h3>
            <button onClick={nextMonth}>❯</button>
          </div>

          <div className="calendar-grid">

            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(
              (day, index) => (
                <div className="weekday" key={index}>
                  {day}
                </div>
              )
            )}

            {days.map((day, index) => {
              if (day === null) {
                return <div key={index}></div>;
              }

              const dayDate = formatDate(year, month, day);

              const hasStudy = studies.some(
                (study) => study.date === dayDate
              );

              return (
                <button
                  key={index}
                  type="button"
                  aria-pressed={dayDate === selectedDate}
                  className={`calendar-day
                    ${dayDate === todayDate ? 'current-day' : ''}
                    ${dayDate === selectedDate ? 'selected-day' : ''}
                  `}
                  onClick={() => selectDay(day)}
                  disabled={memoSaving || saving}
                >
                  {day}

                  {hasStudy && (
                    <span className="study-dot"></span>
                  )}
                </button>
              );
            })}

          </div>
        </section>

        <section className="progress">

          <h3>학습 달성률</h3>

          <div className="progress-mode">

            <button
              type="button"
              className={progressMode === 'daily' ? 'active' : ''}
              aria-pressed={progressMode === 'daily'}
              onClick={() => setProgressMode('daily')}
            >
              일별
            </button>

            <button
              type="button"
              className={progressMode === 'monthly' ? 'active' : ''}
              aria-pressed={progressMode === 'monthly'}
              onClick={() => setProgressMode('monthly')}
            >
              월별
            </button>

          </div>

          <p className="selected-date">
            {progressMode === 'daily'
              ? selectedDate
              : `${year}년 ${month + 1}월`}
          </p>

          <div
            className="progress-circle"
            style={{
              background: `conic-gradient(
                #8cbfda ${progressRate}%,
                #e5f1f8 ${progressRate}%
              )`
            }}
          >
            <span>
              {loading || loadError ? '-' : `${progressRate}%`}
            </span>
          </div>

          <p>
            {loading
              ? '불러오는 중...'
              : loadError
                ? '조회 실패'
                : `전체 ${totalCount}개 · 완료 ${completedCount}개`}
          </p>

        </section>

      </div>

      <section className="study-plan">

        <h2>Add Study Plan</h2>

        <div className="input-group">

          <input
            type="text"
            placeholder="과목명"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            disabled={saving}
          />

          <input
            type="text"
            placeholder="학습 내용"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={saving}
          />

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={saving}
          />

          <button
            onClick={addStudyPlan}
            disabled={saving || memoSaving}
          >
            {saving ? '저장 중...' : '+ 추가'}
          </button>

        </div>

      </section>

      <section className="study-list">

        <div className="study-list-header">
          <h2>
            {selectedDate === todayDate
              ? "Today's To-do"
              : "Study Plan"}
          </h2>

          <span>{selectedDate}</span>
        </div>

        <hr />

        {loading ? (
          <div className="empty-list">
            <p>학습 계획을 불러오는 중입니다.</p>
          </div>
        ) : loadError ? (
          <div className="empty-list">
            <p>학습 계획을 불러오지 못했습니다.</p>
          </div>
        ) : selectedStudies.length === 0 ? (
          <div className="empty-list">
            <p>등록된 학습 계획이 없습니다.</p>
            <small>선택한 날짜의 학습 계획을 추가해 보세요!</small>
          </div>
        ) : (
          selectedStudies.map((study) => {
            const context = new StudyStateContext(
              study.completed
            );

            return (
              <div
                className={`study-item ${context.getCompleted() ? 'completed' : ''}`}
                key={study.id}
              >

                <input
                  type="checkbox"
                  className="complete-check"
                  aria-label={`${study.subject} 학습 완료`}
                  checked={context.getCompleted()}
                  onChange={() =>
                    toggleCompleted(study.id, study.completed)
                  }
                />

                <div className="study-info">
                  <h3>{study.subject}</h3>
                  <p>{study.content}</p>
                  <small>
                    {study.date} · {context.getLabel()}
                  </small>
                </div>

                <button
                  className="delete-btn"
                  onClick={() => deleteStudyPlan(study.id)}
                >
                  삭제
                </button>

              </div>
            );
          })
        )}

      </section>

      <section className="memo-section">

        <div className="memo-header">
          <h2>Today's Memo</h2>
          <span>{selectedDate}</span>
        </div>

        <p className="memo-description">
          오늘의 공부 기록과 느낀 점을 남겨 보세요.
        </p>

        <textarea
          className="memo-input"
          placeholder={
            memoLoading
              ? '메모를 불러오는 중입니다.'
              : memoError
                ? '메모를 불러오지 못했습니다.'
                : '오늘은 어떤 공부를 했나요?'
          }
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          disabled={memoLoading || memoSaving || memoError}
        />

        <div className="memo-buttons">

          <button
            className="memo-delete-btn"
            onClick={deleteMemo}
            disabled={memoLoading || memoSaving || memoError || saving}
          >
            삭제
          </button>

          <button
            className="memo-save-btn"
            onClick={saveMemo}
            disabled={memoLoading || memoSaving || memoError || saving}
          >
            {memoSaving ? '처리 중...' : '메모 저장'}
          </button>

        </div>

      </section>

    </>
  );
}

export default App;