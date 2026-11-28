
import { formatDate } from "../data/date.js";

export default function BookingBottomBar({
    selectedDate,
    selectedTime,
    onBack,
    onNext
}) {
    return (
        <section className="bottom-bar">

            <div className="booking-summary">

                <p className="summary-label">
                    Вы выбрали
                </p>

                <p
                    className="summary-value"
                    aria-live="polite"
                >
                    {formatDate(selectedDate)}
                    {" • "}
                    {selectedTime || "Время не выбрано"}
                </p>

            </div>

            <div className="booking-actions">

                <button
                    className="button button-secondary"
                    onClick={onBack}
                >
                    Назад
                </button>

                <button
                    className="button button-primary"
                    disabled={!selectedTime}
                    onClick={onNext}
                >
                    Далее
                </button>

            </div>

        </section>
    );
}
