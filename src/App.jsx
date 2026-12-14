import { useState, useEffect } from 'react';

import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

import { db, auth, provider } from './firebase';

import StudyObserver from './patterns/StudyObserver';
import PlannerFacade from './patterns/PlannerFacade';

import TodayHeader from './components/TodayHeader';
import Calendar from './components/Calendar';
import Progress from './components/Progress';
import StudyForm from './components/StudyForm';
import StudyList from './components/StudyList';
import Memo from './components/Memo';

import {
  isValidStudy,
  isValidMemo
} from './utils/validation';

import './App.css';

const plannerFacade = new PlannerFacade(db);

function formatDate(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function App() {
  const today = new Date();

  const todayDate = formatDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthLoading(false);
      }
    );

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

  useEffect(() => {
    const studyObserver = new StudyObserver();

    const unsubscribeList = studyObserver.subscribe(
      (data) => {
        setStudies(data);
      }
    );

    const unsubscribeProgress = studyObserver.subscribe(
      (data) => {
        const completed = data.filter(
          (study) => study.completed === true
        );

        setCompletedStudies(completed);
      }
    );

    const unsubscribeFirebase = plannerFacade.watchStudies(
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

    const unsubscribe = plannerFacade.watchMemo(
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
    if (!isValidStudy(subject, content, date)) {
      alert('모든 항목을 입력해 주세요!');
      return;
    }

    setSaving(true);

    try {
      await plannerFacade.addStudy(user.uid, {
        subject: subject,
        content: content,
        date: date
      });

      const [newYear, newMonth] = date
        .split('-')
        .map(Number);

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
      await plannerFacade.deleteStudy(user.uid, id);
      alert('학습 계획이 삭제되었습니다!');
    } catch (error) {
      console.error(error);
      alert('학습 계획 삭제에 실패했습니다.');
    }
  }

  async function toggleCompleted(id, completed) {
    try {
      await plannerFacade.toggleStudy(
        user.uid,
        id,
        completed
      );
    } catch (error) {
      console.error(error);
      alert('완료 상태 변경에 실패했습니다.');
    }
  }

  async function saveMemo() {
    if (!isValidMemo(memo)) {
      alert('메모 내용을 입력해 주세요!');
      return;
    }

    setMemoSaving(true);

    try {
      await plannerFacade.saveMemo(
        user.uid,
        selectedDate,
        memo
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
      await plannerFacade.deleteMemo(
        user.uid,
        selectedDate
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
      <TodayHeader today={today} />

      <div className="dashboard">
        <Calendar
          year={year}
          month={month}
          todayDate={todayDate}
          selectedDate={selectedDate}
          studies={studies}
          prevMonth={prevMonth}
          nextMonth={nextMonth}
          selectDay={selectDay}
          disabled={memoSaving || saving}
        />

        <Progress
          year={year}
          month={month}
          selectedDate={selectedDate}
          progressMode={progressMode}
          setProgressMode={setProgressMode}
          studies={studies}
          completedStudies={completedStudies}
          loading={loading}
          loadError={loadError}
        />
      </div>

      <StudyForm
        subject={subject}
        setSubject={setSubject}
        content={content}
        setContent={setContent}
        date={date}
        setDate={setDate}
        saving={saving}
        memoSaving={memoSaving}
        addStudyPlan={addStudyPlan}
      />

      <StudyList
        selectedDate={selectedDate}
        todayDate={todayDate}
        selectedStudies={selectedStudies}
        loading={loading}
        loadError={loadError}
        toggleCompleted={toggleCompleted}
        deleteStudyPlan={deleteStudyPlan}
      />

      <Memo
        selectedDate={selectedDate}
        memo={memo}
        setMemo={setMemo}
        memoLoading={memoLoading}
        memoSaving={memoSaving}
        memoError={memoError}
        saving={saving}
        saveMemo={saveMemo}
        deleteMemo={deleteMemo}
      />
    </>
  );
}

export default App;