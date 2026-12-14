import { db, auth } from '../firebase';

import {
  doc,
  getDocFromServer,
  setDoc,
  deleteDoc
} from 'firebase/firestore';

export async function runSecurityTest(ownerUid) {
  await auth.authStateReady();

  const currentUid = auth.currentUser?.uid;

  const userType = !currentUid
    ? '비로그인 사용자'
    : currentUid === ownerUid
      ? '본인'
      : '다른 사용자';

  const expected = currentUid === ownerUid
    ? '허용'
    : '거절';

  const testId = `security-test-${Date.now()}`;

  const studyRef = doc(
    db,
    'users',
    ownerUid,
    'studies',
    testId
  );

  const memoRef = doc(
    db,
    'users',
    ownerUid,
    'memos',
    testId
  );

  const results = [];

  async function test(name, action) {
    let actual;
    let detail = '';

    try {
      await action();
      actual = '허용';
    } catch (error) {
      actual = error.code === 'permission-denied'
        ? '거절'
        : '실행 오류';

      detail = error.code || error.message;
    }

    results.push({
      사용자: userType,
      검증항목: name,
      예상결과: expected,
      실제결과: actual,
      판정: expected === actual ? 'PASS' : 'FAIL',
      상세정보: detail
    });

    return actual;
  }

  const studyWrite = await test(
    '학습 계획 쓰기',
    () => setDoc(studyRef, {
      subject: '보안 테스트',
      content: '접근 권한 확인',
      date: '2026-12-14',
      completed: false
    })
  );

  await test(
    '학습 계획 읽기',
    () => getDocFromServer(studyRef)
  );

  const memoWrite = await test(
    '메모 쓰기',
    () => setDoc(memoRef, {
      date: '2026-12-14',
      content: '보안 테스트'
    })
  );

  await test(
    '메모 읽기',
    () => getDocFromServer(memoRef)
  );

  if (studyWrite === '허용') {
    try {
      await deleteDoc(studyRef);
    } catch (error) {
      console.warn('테스트 학습 계획 삭제 실패', error);
    }
  }

  if (memoWrite === '허용') {
    try {
      await deleteDoc(memoRef);
    } catch (error) {
      console.warn('테스트 메모 삭제 실패', error);
    }
  }

  console.table(results);

  console.log(
    JSON.stringify(results, null, 2)
  );

  return results;
}