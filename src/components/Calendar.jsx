function Calendar({
  year,
  month,
  todayDate,
  selectedDate,
  studies,
  prevMonth,
  nextMonth,
  selectDay,
  disabled
}) {
  const months = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
  ];

  function formatDate(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= lastDate; i++) {
    days.push(i);
  }

  return (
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
              disabled={disabled}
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
  );
}

export default Calendar;