
import {
    buildCalendarGrid,
    compareDates,
    isDateSelectable,
    formatDate,
    WEEKDAYS_SHORT
} from "../data/date.js";

export default function CalendarGrid({
    month,
    year,
    selectedDate,
    today,
    onDayClick
}) {
    const weeks = buildCalendarGrid(year, month);

    return (
        <div className="calendar-grid">

            {WEEKDAYS_SHORT.map(weekday => (
                <span className="weekday" key={weekday}>
                    {weekday}
                </span>
            ))}

            {weeks.flat().map((day, index) => {

                if (day === null) {
                    return (
                        <span
                            className="empty-day"
                            key={`empty-${index}`}
                        />
                    );
                }

                const date = new Date(year, month, day);

                const selectable = isDateSelectable(
                    day,
                    month,
                    year,
                    today
                );

                const isSelected =
                    compareDates(date, selectedDate) === 0;

                const isToday =
                    compareDates(date, today) === 0;

                const classes = [
                    "day",
                    !selectable ? "disabled" : "",
                    isSelected ? "selected" : "",
                    isToday ? "today" : ""
                ].filter(Boolean).join(" ");

                return (
                    <button
                        key={`day-${day}`}
                        className={classes}
                        disabled={!selectable}
                        aria-label={formatDate(date)}
                        aria-pressed={isSelected}
                        onClick={() => onDayClick(day)}
                    >
                        {day}
                    </button>
                );
            })}

        </div>
    );
}
