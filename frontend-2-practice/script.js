
// ==========================================
// 1. ДАННЫЕ
// ==========================================

const MONTHS_NOMINATIVE = [
    "Январь", "Февраль", "Март", "Апрель",
    "Май", "Июнь", "Июль", "Август",
    "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

const MONTHS_GENITIVE = [
    "января", "февраля", "марта", "апреля",
    "мая", "июня", "июля", "августа",
    "сентября", "октября", "ноября", "декабря"
];

const DAYS_OF_WEEK = [
    "Воскресенье", "Понедельник", "Вторник",
    "Среда", "Четверг", "Пятница", "Суббота"
];

const WEEKDAYS_SHORT = [
    "Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"
];

const AVAILABLE_TIMES = [
    "10:00", "11:00", "12:00",
    "13:00", "14:00", "15:00"
];

const today = new Date();
today.setHours(0, 0, 0, 0);


// ==========================================
// 2. СОСТОЯНИЕ
// ==========================================

const state = {
    currentMonth: today.getMonth(),
    currentYear: today.getFullYear(),
    selectedDay: today.getDate(),
    selectedMonth: today.getMonth(),
    selectedYear: today.getFullYear(),
    selectedTime: null,
    slots: []
};


// ==========================================
// 3. ЧИСТЫЕ ФУНКЦИИ
// ==========================================

// Построение сетки календаря
function buildCalendarGrid(year, month) {
    const firstDay = new Date(year, month, 1);

    const daysInMonth = new Date(
        year, month + 1, 0
    ).getDate();

    const offset = (firstDay.getDay() + 6) % 7;

    const cells = [];

    for (let i = 0; i < offset; i++) {
        cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        cells.push(day);
    }

    while (cells.length % 7 !== 0) {
        cells.push(null);
    }

    const weeks = [];

    for (let i = 0; i < cells.length; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }

    return weeks;
}


// Сравнение дат без учета времени
function compareDates(date1, date2) {
    const first = new Date(
        date1.getFullYear(),
        date1.getMonth(),
        date1.getDate()
    );

    const second = new Date(
        date2.getFullYear(),
        date2.getMonth(),
        date2.getDate()
    );

    return first.getTime() - second.getTime();
}


// Проверка доступности даты
function isDateSelectable(day, month, year, currentDate) {
    const date = new Date(year, month, day);

    return compareDates(date, currentDate) >= 0;
}


// Получение выбранной даты
function getSelectedDate() {
    return new Date(
        state.selectedYear,
        state.selectedMonth,
        state.selectedDay
    );
}


// Форматирование даты
function formatDate(date) {
    const weekday = DAYS_OF_WEEK[date.getDay()];
    const day = date.getDate();
    const month = MONTHS_GENITIVE[date.getMonth()];
    const year = date.getFullYear();

    return `${weekday}, ${day} ${month} ${year}`;
}


// Генерация демонстрационных слотов
function getSlotsForDate(date) {
    const day = date.getDate();

    // Пятое число каждого месяца полностью занято
    if (day === 5) {
        return AVAILABLE_TIMES.map(time => ({
            time: time,
            occupied: true
        }));
    }

    // Занятость зависит от выбранного дня
    const occupiedTimes = day % 2 === 0
        ? ["11:00", "13:00"]
        : ["10:00", "14:00"];

    const now = new Date();

    return AVAILABLE_TIMES.map(time => {
        const [hours, minutes] = time.split(":").map(Number);

        const slotDate = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            hours,
            minutes
        );

        return {
            time: time,
            occupied:
                occupiedTimes.includes(time) ||
                slotDate <= now
        };
    });
}


// ==========================================
// 4. РЕНДЕР КАЛЕНДАРЯ
// ==========================================

function renderCalendar() {
    const calendar = document.querySelector("#calendar-grid");
    const monthTitle = document.querySelector("#month-title");

    monthTitle.textContent =
        `${MONTHS_NOMINATIVE[state.currentMonth]} ${state.currentYear}`;

    const weeks = buildCalendarGrid(
        state.currentYear,
        state.currentMonth
    );

    let html = WEEKDAYS_SHORT.map(day => `
        <span class="weekday">${day}</span>
    `).join("");

    weeks.forEach(week => {
        week.forEach(day => {

            if (day === null) {
                html += '<span class="empty-day"></span>';
                return;
            }

            const selectable = isDateSelectable(
                day,
                state.currentMonth,
                state.currentYear,
                today
            );

            const isSelected =
                day === state.selectedDay &&
                state.currentMonth === state.selectedMonth &&
                state.currentYear === state.selectedYear;

            const date = new Date(
                state.currentYear,
                state.currentMonth,
                day
            );

            const isToday = compareDates(date, today) === 0;

            let classes = "day";

            if (!selectable) classes += " disabled";
            if (isSelected) classes += " selected";
            if (isToday) classes += " today";

            html += `
                <button
                    class="${classes}"
                    data-day="${day}"
                    aria-label="${formatDate(date)}"
                    aria-pressed="${isSelected}"
                    ${!selectable ? "disabled" : ""}
                >
                    ${day}
                </button>
            `;
        });
    });

    calendar.innerHTML = html;

    // Обработчики назначаются после каждого рендера
    calendar.querySelectorAll(".day:not(:disabled)")
        .forEach(button => {
            button.addEventListener("click", onDayClick);
        });
}


// ==========================================
// 5. РЕНДЕР СЛОТОВ ВРЕМЕНИ
// ==========================================

function renderTimeSlots() {
    const timeGrid = document.querySelector("#time-grid");
    const selectedDate = document.querySelector("#selected-date");
    const timeHint = document.querySelector("#time-hint");

    const date = getSelectedDate();

    selectedDate.textContent =
        `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} · ` +
        DAYS_OF_WEEK[date.getDay()].toLowerCase();

    state.slots = getSlotsForDate(date);

    const hasAvailableSlots = state.slots.some(
        slot => !slot.occupied
    );

    if (!hasAvailableSlots) {
        timeGrid.innerHTML = `
            <p class="empty-slots">
                На эту дату нет свободного времени.
                Выберите другой день.
            </p>
        `;

        timeHint.textContent = "Все слоты заняты или уже прошли.";
        return;
    }

    timeHint.textContent =
        "Выберите удобное время посещения.";

    timeGrid.innerHTML = state.slots.map(slot => {
        let classes = "time-slot";

        if (slot.occupied) classes += " occupied";

        if (slot.time === state.selectedTime) {
            classes += " selected";
        }

        return `
            <button
                class="${classes}"
                data-time="${slot.time}"
                aria-pressed="${slot.time === state.selectedTime}"
                ${slot.occupied ? "disabled" : ""}
            >
                ${slot.time}
            </button>
        `;
    }).join("");

    timeGrid.querySelectorAll(".time-slot:not(:disabled)")
        .forEach(button => {
            button.addEventListener("click", onTimeSlotClick);
        });
}


// ==========================================
// 6. ОБРАБОТЧИКИ СОБЫТИЙ
// ==========================================

// Выбор дня
function onDayClick(event) {
    const day = Number(event.currentTarget.dataset.day);

    if (!isDateSelectable(
        day,
        state.currentMonth,
        state.currentYear,
        today
    )) {
        return;
    }

    state.selectedDay = day;
    state.selectedMonth = state.currentMonth;
    state.selectedYear = state.currentYear;

    // Сбрасываем время при смене даты
    state.selectedTime = null;

    hideMessage();

    renderCalendar();
    renderTimeSlots();
    updateBottomBar();
}


// Выбор времени
function onTimeSlotClick(event) {
    const time = event.currentTarget.dataset.time;

    const slot = getSlotsForDate(getSelectedDate())
        .find(item => item.time === time);

    if (!slot || slot.occupied) {
        state.selectedTime = null;
        renderTimeSlots();
        updateBottomBar();
        return;
    }

    state.selectedTime = time;

    hideMessage();

    renderTimeSlots();
    updateBottomBar();
}


// Переключение месяцев
function changeMonth(direction) {
    const newDate = new Date(
        state.currentYear,
        state.currentMonth + direction,
        1
    );

    state.currentMonth = newDate.getMonth();
    state.currentYear = newDate.getFullYear();

    hideMessage();
    renderCalendar();
}


// Настройка стрелок календаря
function setupMonthNavigation() {
    document.querySelector("#prev-month")
        .addEventListener("click", () => changeMonth(-1));

    document.querySelector("#next-month")
        .addEventListener("click", () => changeMonth(1));
}


// ==========================================
// 7. НИЖНЯЯ ПАНЕЛЬ
// ==========================================

function updateBottomBar() {
    const summary = document.querySelector("#booking-summary");
    const nextButton = document.querySelector("#next-button");

    const date = formatDate(getSelectedDate());

    const time = state.selectedTime || "Время не выбрано";

    summary.textContent = `${date} • ${time}`;

    nextButton.disabled = !state.selectedTime;
}


// Сообщение пользователю
function showMessage(text) {
    const message = document.querySelector("#booking-message");

    message.textContent = text;
    message.hidden = false;
}


function hideMessage() {
    document.querySelector("#booking-message").hidden = true;
}


// Кнопка Далее
function onNextClick() {
    if (!state.selectedTime) {
        return;
    }

    const slot = getSlotsForDate(getSelectedDate())
        .find(item => item.time === state.selectedTime);

    if (!slot || slot.occupied) {
        state.selectedTime = null;

        renderTimeSlots();
        updateBottomBar();

        showMessage("Это время уже недоступно. Выберите другое.");
        return;
    }

    const booking = {
        master: "Дмитрий",
        service: "Мужская стрижка",
        day: state.selectedDay,
        month: state.selectedMonth + 1,
        year: state.selectedYear,
        time: state.selectedTime
    };

    // Сохраняем выбранные данные
    try {
        localStorage.setItem(
            "barberHouseBooking",
            JSON.stringify(booking)
        );
    } catch (error) {
        console.warn("Локальное сохранение недоступно", error);
    }

    showMessage(
        `Дата и время выбраны: ` +
        `${formatDate(getSelectedDate())} в ${state.selectedTime}.`
    );
}


// Кнопка Назад
function onBackClick() {
    state.selectedTime = null;

    hideMessage();
    renderTimeSlots();
    updateBottomBar();
}


// ==========================================
// 8. ИНИЦИАЛИЗАЦИЯ
// ==========================================

function init() {
    renderCalendar();
    renderTimeSlots();
    updateBottomBar();

    setupMonthNavigation();

    document.querySelector("#next-button")
        .addEventListener("click", onNextClick);

    document.querySelector("#back-button")
        .addEventListener("click", onBackClick);
}

document.addEventListener("DOMContentLoaded", init);
