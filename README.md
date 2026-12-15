# My Study Planner

## 1. 프로젝트 소개

My Study Planner는 날짜별로 학습 계획을 세우고 공부한 내용을 기록할 수 있는 개인 학습 관리 웹사이트입니다.

달력을 통해 학습 계획을 관리하고, 완료한 학습 계획을 바탕으로 달성률을 확인할 수 있도록 구현했습니다. 간단한 다이어리 메모 기능도 추가했습니다.

## 2. 주요 기능

- Google 계정 로그인 및 로그아웃
- 달력을 통한 날짜별 학습 계획 관리
- 학습 계획 등록, 조회 및 삭제
- 학습 완료 여부 변경
- 일별, 월별 학습 달성률 확인
- 다이어리 메모 작성, 수정 및 삭제
- 사용자별 데이터 저장 및 관리
- 빈 입력값 검사 및 오류 메시지 출력

## 3. 사용 기술

| 구분 | 사용 기술 |
|---|---|
| 프런트엔드 | React, JavaScript, CSS |
| 개발 환경 | Vite, VS Code |
| 로그인 | Firebase Authentication |
| 데이터 저장 | Cloud Firestore |
| 테스트 | Vitest |
| 버전 관리 | Git, GitHub |
| 자동화 검사 | GitHub Actions |
| 배포 | JCloud, Nginx |

## 4. 실행 방법

### 프로젝트 다운로드

```bash
git clone https://github.com/KJH724/study-planner.git
cd study-planner
```

### 패키지 설치

```bash
npm install
```

### 프로젝트 실행

```bash
npm run dev
```

브라우저에서 http://localhost:5173 으로 접속합니다.

### 프로젝트 빌드

```bash
npm run build
```

### 테스트 실행

```bash
npm test
```

## 5. Firebase 설정

Firebase Authentication을 사용하여 Google 계정으로 로그인할 수 있도록 구현했습니다.

학습 계획과 다이어리 메모는 Cloud Firestore에 저장되며, 새로고침하거나 다시 로그인해도 기존 데이터가 유지됩니다.

Firebase 연결 정보는 `src/firebase.js`에서 확인할 수 있습니다.

다른 Firebase 프로젝트를 사용할 경우 다음 설정이 필요합니다.

- Firebase 웹 앱 등록 및 연결 정보 수정
- Google 로그인 활성화
- Cloud Firestore 생성
- Firebase 보안 규칙 적용
- 승인된 도메인 추가

### 데이터 구조

```text
users
 └── 사용자 UID
      ├── studies
      │    └── 학습 계획 ID
      │         ├── subject
      │         ├── content
      │         ├── date
      │         └── completed
      └── memos
           └── 날짜
                ├── date
                └── content
```

### 데이터 접근 권한

사용자의 UID를 기준으로 데이터를 구분했습니다. 로그인한 사용자는 자신의 데이터에만 접근할 수 있습니다.

로그인하지 않은 사용자나 다른 사용자의 데이터에 대한 접근은 Firebase Security Rules를 통해 제한했습니다.

보안 규칙은 `firestore.rules` 파일에서 확인할 수 있습니다.

## 6. 적용한 디자인 패턴

프로그램의 구조를 개선하고 기능을 효율적으로 관리하기 위해 총 8개의 디자인 패턴을 적용했습니다.

| 디자인 패턴 | 적용 내용 |
|---|---|
| Singleton | Firebase 인스턴스 관리 |
| Factory Method | 학습 계획과 메모 객체 생성 |
| Adapter | Firebase 데이터 변환 |
| Observer | 학습 데이터 변경 전달 |
| Strategy | 일별, 월별 달성률 계산 |
| State | 학습 완료 상태 관리 |
| Command | 학습 계획 등록, 삭제 및 상태 변경 |
| Facade | 여러 학습 관리 기능을 하나로 연결 |

디자인 패턴 관련 코드는 `src/patterns` 폴더에서 확인할 수 있습니다.

## 7. 프로젝트 구조

```text
study-planner
 ├── .github/workflows
 ├── docs
 ├── src
 │    ├── components
 │    ├── patterns
 │    ├── security
 │    ├── test
 │    ├── utils
 │    ├── App.jsx
 │    └── firebase.js
 ├── firestore.rules
 ├── package.json
 └── README.md
```

- components: 화면 구성 요소
- patterns: 디자인 패턴 관련 코드
- security: Firebase 접근 권한 테스트
- test: 자동화 테스트 코드
- utils: 입력값 검사 코드
- docs: 테스트 및 검증 결과

## 8. 테스트 및 검증 결과

| 검증 항목 | 결과 |
|---|---|
| 디자인 패턴 테스트 | 22/22 통과 |
| 입력값 검사 테스트 | 8/8 통과 |
| Firebase 보안 규칙 시뮬레이션 | 12/12 통과 |
| Firebase 접근 권한 테스트 | 12/12 통과 |
| 배포 환경 기능 검증 | 14/14 통과 |
| GitHub Actions | 빌드 및 테스트 성공 |

자세한 검증 결과는 다음 파일에 기록했습니다.

- `docs/test-results.txt`
- `docs/security-results.txt`
- `docs/deployment-results.txt`

## 9. 배포 정보

JCloud에 React 빌드 결과물을 배포하고 Nginx를 사용하여 웹사이트에 접속할 수 있도록 설정했습니다.

배포 주소: http://s.jedutools.io:21140

로그인 방법: Google 계정 로그인

### 사용 방법

1. 배포 주소에 접속합니다.
2. Google 계정으로 로그인합니다.
3. 달력에서 원하는 날짜를 선택합니다.
4. 과목명과 학습 내용을 입력하여 학습 계획을 등록합니다.
5. 학습 완료 여부를 변경하고 달성률을 확인합니다.
6. 다이어리 메모를 작성하고 저장합니다.
7. 새로고침하여 데이터가 유지되는지 확인합니다.
8. 학습 계획과 메모를 삭제합니다.
9. 로그아웃합니다.

## 10. 개발자

- 전북대학교 컴퓨터인공지능학부
- 김주현
- 개인 프로젝트