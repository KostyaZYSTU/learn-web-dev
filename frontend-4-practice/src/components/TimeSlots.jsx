
import {
    MONTHS_GENITIVE,
    DAYS_OF_WEEK
} from "../data/date.js";

export default function TimeSlots({
    selectedDate,
    slots,
    selectedTime,
    onTimeClick,
    loading,
    error,
    onRetry
}) {

    const day = selectedDate.getDate();

    const month =
        MONTHS_GENITIVE[selectedDate.getMonth()];

    const weekday =
        DAYS_OF_WEEK[selectedDate.getDay()].toLowerCase();

    const hasAvailableSlots = slots.some(
        slot => !slot.occupied
    );

    return (
        <article className="time-card">

            <h2>Доступное время</h2>

            <p className="selected-date">
                {day} {month} · {weekday}
            </p>

            {loading ? (

                <div
                    className="slots-loading"
                    role="status"
                >

                    <div className="spinner" />

                    <p>Загрузка слотов…</p>

                    <span>
                        Получаем данные с сервера
                    </span>

                </div>

            ) : error ? (

                <div className="slots-error" role="alert">

                    <p>{error}</p>

                    <button
                        className="button button-primary"
                        onClick={onRetry}
                    >
                        Повторить
                    </button>

                </div>

            ) : (

                <>

                    <div className="time-grid">

                        {hasAvailableSlots ? (

                            slots.map(slot => {

                                const classes = [
                                    "time-slot",
                                    slot.occupied
                                        ? "occupied"
                                        : "",
                                    slot.time === selectedTime
                                        ? "selected"
                                        : ""
                                ].filter(Boolean).join(" ");

                                return (

                                    <button
                                        key={slot.time}
                                        className={classes}
                                        disabled={slot.occupied}
                                        aria-pressed={
                                            slot.time === selectedTime
                                        }
                                        onClick={() =>
                                            onTimeClick(slot.time)
                                        }
                                    >
                                        {slot.time}
                                    </button>

                                );
                            })

                        ) : (

                            <p className="empty-slots">
                                На эту дату нет свободного времени.
                                Выберите другой день.
                            </p>

                        )}

                    </div>

                    <p className="time-hint">

                        {hasAvailableSlots
                            ? "Выберите удобное время посещения."
                            : "Все слоты заняты."}

                    </p>

                </>

            )}

        </article>
    );
}
