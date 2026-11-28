
import { MONTHS_NOMINATIVE } from "../data/date.js";

export default function CalendarHeader({
    month,
    year,
    onPrevMonth,
    onNextMonth
}) {
    return (
        <div className="calendar-header">

            <button
                className="month-button"
                onClick={onPrevMonth}
                aria-label="Предыдущий месяц"
            >
                ‹
            </button>

            <h2>
                {MONTHS_NOMINATIVE[month]} {year}
            </h2>

            <button
                className="month-button"
                onClick={onNextMonth}
                aria-label="Следующий месяц"
            >
                ›
            </button>

        </div>
    );
}
