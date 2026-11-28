
import CalendarHeader from "./CalendarHeader.jsx";
import CalendarGrid from "./CalendarGrid.jsx";

export default function Calendar({
    month,
    year,
    selectedDate,
    today,
    onDayClick,
    onPrevMonth,
    onNextMonth
}) {
    return (
        <article className="calendar-card">

            <CalendarHeader
                month={month}
                year={year}
                onPrevMonth={onPrevMonth}
                onNextMonth={onNextMonth}
            />

            <CalendarGrid
                month={month}
                year={year}
                selectedDate={selectedDate}
                today={today}
                onDayClick={onDayClick}
            />

            <div className="calendar-legend">

                <span>
                    <i className="legend-dot available-dot" />
                    Доступно
                </span>

                <span>
                    <i className="legend-dot selected-dot" />
                    Выбрано
                </span>

                <span>
                    <i className="legend-dot disabled-dot" />
                    Недоступно
                </span>

            </div>

        </article>
    );
}
