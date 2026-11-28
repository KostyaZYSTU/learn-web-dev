
import { useState } from "react";

import Header from "./components/Header.jsx";
import BookingSteps from "./components/BookingSteps.jsx";
import Calendar from "./components/Calendar.jsx";
import TimeSlots from "./components/TimeSlots.jsx";
import BookingBottomBar from "./components/BookingBottomBar.jsx";
import Footer from "./components/Footer.jsx";

import {
    isDateSelectable,
    formatDate
} from "./data/date.js";

import { getSlotsForDate } from "./data/slots.js";

export default function App() {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Состояние приложения

    const [currentMonth, setCurrentMonth] = useState(
        today.getMonth()
    );

    const [currentYear, setCurrentYear] = useState(
        today.getFullYear()
    );

    const [selectedDay, setSelectedDay] = useState(
        today.getDate()
    );

    const [selectedMonth, setSelectedMonth] = useState(
        today.getMonth()
    );

    const [selectedYear, setSelectedYear] = useState(
        today.getFullYear()
    );

    const [selectedTime, setSelectedTime] = useState(null);

    const [slots, setSlots] = useState(
        () => getSlotsForDate(today)
    );

    const [message, setMessage] = useState("");

    const selectedDate = new Date(
        selectedYear,
        selectedMonth,
        selectedDay
    );


    // 2. Выбор дня

    function handleDayClick(day) {

        if (!isDateSelectable(
            day,
            currentMonth,
            currentYear,
            today
        )) {
            return;
        }

        const newDate = new Date(
            currentYear,
            currentMonth,
            day
        );

        setSelectedDay(day);
        setSelectedMonth(currentMonth);
        setSelectedYear(currentYear);

        // Сбрасываем время при смене дня
        setSelectedTime(null);

        // Обновляем слоты
        setSlots(getSlotsForDate(newDate));

        setMessage("");
    }


    // 3. Выбор времени

    function handleTimeClick(time) {

        const freshSlots = getSlotsForDate(selectedDate);

        const slot = freshSlots.find(
            item => item.time === time
        );

        if (!slot || slot.occupied) {
            setSlots(freshSlots);
            setSelectedTime(null);
            return;
        }

        setSelectedTime(time);
        setMessage("");
    }


    // 4. Переключение месяцев

    function changeMonth(direction) {

        const newDate = new Date(
            currentYear,
            currentMonth + direction,
            1
        );

        setCurrentMonth(newDate.getMonth());
        setCurrentYear(newDate.getFullYear());

        setMessage("");
    }


    function handlePrevMonth() {
        changeMonth(-1);
    }


    function handleNextMonth() {
        changeMonth(1);
    }


    // 5. Кнопка Назад

    function handleBack() {

        setSelectedTime(null);
        setMessage("");
    }


    // 6. Кнопка Далее

    function handleNext() {

        if (!selectedTime) {
            return;
        }

        const freshSlots = getSlotsForDate(selectedDate);

        const slot = freshSlots.find(
            item => item.time === selectedTime
        );

        if (!slot || slot.occupied) {

            setSlots(freshSlots);
            setSelectedTime(null);

            setMessage(
                "Это время уже недоступно. Выберите другое."
            );

            return;
        }

        const booking = {
            master: "Дмитрий",
            service: "Мужская стрижка",
            day: selectedDay,
            month: selectedMonth + 1,
            year: selectedYear,
            time: selectedTime
        };

        try {
            localStorage.setItem(
                "barberHouseBooking",
                JSON.stringify(booking)
            );
        } catch (error) {
            console.warn(
                "Локальное сохранение недоступно",
                error
            );
        }

        setMessage(
            `Дата и время выбраны: ` +
            `${formatDate(selectedDate)} в ${selectedTime}.`
        );
    }


    // 7. Отображение страницы

    return (
        <>

            <Header />

            <main className="container main-content">

                <BookingSteps />

                <section className="page-heading">

                    <h1>Выберите дату и время</h1>

                    <p>
                        Шаг 3 из 5 · Мужская стрижка
                    </p>

                </section>

                <section className="booking-grid">

                    <Calendar
                        month={currentMonth}
                        year={currentYear}
                        selectedDate={selectedDate}
                        today={today}
                        onDayClick={handleDayClick}
                        onPrevMonth={handlePrevMonth}
                        onNextMonth={handleNextMonth}
                    />

                    <TimeSlots
                        selectedDate={selectedDate}
                        slots={slots}
                        selectedTime={selectedTime}
                        onTimeClick={handleTimeClick}
                    />

                </section>

                <BookingBottomBar
                    selectedDate={selectedDate}
                    selectedTime={selectedTime}
                    onBack={handleBack}
                    onNext={handleNext}
                />

                {message && (
                    <p
                        className="booking-message"
                        role="status"
                    >
                        {message}
                    </p>
                )}

            </main>

            <Footer />

        </>
    );
}
