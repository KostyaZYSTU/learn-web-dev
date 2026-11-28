
const steps = [
    { text: "✓ Мастер", status: "completed" },
    { text: "✓ Услуга", status: "completed" },
    { text: "3 Дата и время", status: "active" },
    { text: "4 Контакты", status: "" },
    { text: "5 Подтверждение", status: "" }
];

export default function BookingSteps() {
    return (
        <nav
            className="booking-steps"
            aria-label="Этапы записи"
        >
            {steps.map(step => (
                <span
                    key={step.text}
                    className={`step ${step.status}`}
                >
                    {step.text}
                </span>
            ))}
        </nav>
    );
}
