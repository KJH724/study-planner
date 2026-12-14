function TodayHeader({ today }) {
  const months = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
  ];

  const weekdays = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday',
    'Thursday', 'Friday', 'Saturday'
  ];

  return (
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
  );
}

export default TodayHeader;