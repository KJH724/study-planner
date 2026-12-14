function StudyForm({
  subject,
  setSubject,
  content,
  setContent,
  date,
  setDate,
  saving,
  memoSaving,
  addStudyPlan
}) {
  return (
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
  );
}

export default StudyForm;