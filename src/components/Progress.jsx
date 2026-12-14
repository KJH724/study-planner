import {
  DailyStrategy,
  MonthlyStrategy,
  ProgressCalculator
} from '../patterns/ProgressStrategy';

const dailyCalculator = new ProgressCalculator(
  new DailyStrategy()
);

const monthlyCalculator = new ProgressCalculator(
  new MonthlyStrategy()
);

function Progress({
  year,
  month,
  selectedDate,
  progressMode,
  setProgressMode,
  studies,
  completedStudies,
  loading,
  loadError
}) {
  const calculator = progressMode === 'daily'
    ? dailyCalculator
    : monthlyCalculator;

  const progressDate = progressMode === 'daily'
    ? selectedDate
    : `${year}-${String(month + 1).padStart(2, '0')}-01`;

  const {
    totalCount,
    completedCount,
    progressRate
  } = calculator.calculate(
    studies,
    completedStudies,
    progressDate
  );

  return (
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
  );
}

export default Progress;