import { StudyStateContext } from '../patterns/StudyState';

function StudyList({
  selectedDate,
  todayDate,
  selectedStudies,
  loading,
  loadError,
  toggleCompleted,
  deleteStudyPlan
}) {
  return (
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
  );
}

export default StudyList;