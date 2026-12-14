function Memo({
  selectedDate,
  memo,
  setMemo,
  memoLoading,
  memoSaving,
  memoError,
  saving,
  saveMemo,
  deleteMemo
}) {
  return (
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
  );
}

export default Memo;