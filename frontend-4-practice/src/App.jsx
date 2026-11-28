
import { useState, useEffect } from "react";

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

import { fetchToday, fetchSlots } from "./api.js";

export default function App() {

    // 1. Состояние приложения

    const [today, setToday] = useState(null);

    const [currentMonth, setCurrentMonth] = useState(null);
    const [currentYear, setCurrentYear] = useState(null);

    const [selectedDay, setSelectedDay] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [selectedYear, setSelectedYear] = useState(null);

    const [selectedTime, setSelectedTime] = useState(null);
    const [slots, setSlots] = useState([]);

    const [todayLoading, setTodayLoading] = useState(true);
    const [todayError, setTodayError] = useState("");

    const [slotsLoading, setSlotsLoading] = useState(true);
    const [slotsError, setSlotsError] = useState("");

    const [message, setMessage] = useState("");

    const [todayRetry, setTodayRetry] = useState(0);
    const [slotsRetry, setSlotsRetry] = useState(0);


    // 2. Получение сегодняшней даты с сервера

    useEffect(() => {

        let active = true;

        async function loadToday() {

            setTodayLoading(true);
            setTodayError("");

            try {

                const data = await fetchToday();

                if (!active) return;

                const date = new Date(
                    data.year,
                    data.month,
                    data.day
                );

                setToday(date);

                setCurrentMonth(data.month);
                setCurrentYear(data.year);

                setSelectedDay(data.day);
                setSelectedMonth(data.month);
                setSelectedYear(data.year);

                setSelectedTime(null);

            } catch (error) {

                if (!active) return;

                setTodayError(
                    "Не удалось загрузить текущую дату. " +
                    "Проверьте подключение к серверу."
                );

                console.error(error);

            } finally {

                if (active) {
                    setTodayLoading(false);
                }
            }
        }

        loadToday();

        return () => {
            active = false;
        };

    }, [todayRetry]);


    // 3. Получение слотов при смене даты

    useEffect(() => {

        if (
            selectedDay === null ||
            selectedMonth === null ||
            selectedYear === null
        ) {
            return;
        }

        let active = true;

        const requestedDate = {
            day: selectedDay,
            month: selectedMonth,
            year: selectedYear
        };

        async function loadSlots() {

            setSlotsLoading(true);
            setSlotsError("");
            setSlots([]);
            setSelectedTime(null);

            try {

                const data = await fetchSlots(requestedDate);

                // Игнорируем устаревшие ответы
                if (!active) return;

                // Проверяем дату ответа
                if (
                    data.date.day !== requestedDate.day ||
                    data.date.month !== requestedDate.month ||
                    data.date.year !== requestedDate.year
                ) {
                    throw new Error(
                        "Сервер вернул слоты другой даты"
                    );
                }

                // Преобразуем available в occupied
                const receivedSlots = data.slots.map(slot => ({
                    time: slot.time,
                    occupied: !slot.available
                }));

                setSlots(receivedSlots);

            } catch (error) {

                if (!active) return;

                setSlotsError(
                    "Не удалось загрузить свободное время. " +
                    "Попробуйте ещё раз."
                );

                console.error(error);

            } finally {

                if (active) {
                    setSlotsLoading(false);
                }
            }
        }

        loadSlots();

        return () => {
            active = false;
        };

    }, [
        selectedDay,
        selectedMonth,
        selectedYear,
        slotsRetry
    ]);


    // 4. Выбранная дата

    const selectedDate = selectedDay !== null
        ? new Date(
            selectedYear,
            selectedMonth,
            selectedDay
        )
        : null;


    // 5. Выбор дня

    function handleDayClick(day) {

        if (!isDateSelectable(
            day,
            currentMonth,
            currentYear,
            today
        )) {
            return;
        }

        if (
            day === selectedDay &&
            currentMonth === selectedMonth &&
            currentYear === selectedYear
        ) {
            return;
        }

        setSelectedTime(null);
        setSlots([]);
        setSlotsLoading(true);
        setSlotsError("");
        setMessage("");

        setSelectedDay(day);
        setSelectedMonth(currentMonth);
        setSelectedYear(currentYear);
    }


    // 6. Выбор времени

    function handleTimeClick(time) {

        if (slotsLoading || slotsError) return;

        const slot = slots.find(
            item => item.time === time
        );

        if (!slot || slot.occupied) return;

        setSelectedTime(time);
        setMessage("");
    }


    // 7. Переключение месяцев

    function changeMonth(direction) {

        const date = new Date(
            currentYear,
            currentMonth + direction,
            1
        );

        setCurrentMonth(date.getMonth());
        setCurrentYear(date.getFullYear());

        setMessage("");
    }


    // 8. Кнопка Назад

    function handleBack() {

        setSelectedTime(null);
        setMessage("");
    }


    // 9. Кнопка Далее

    function handleNext() {

        if (
            !selectedTime ||
            slotsLoading ||
            slotsError
        ) {
            return;
        }

        const slot = slots.find(
            item => item.time === selectedTime
        );

        if (!slot || slot.occupied) return;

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


    // 10. Отображение страницы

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

                {todayLoading ? (

                    <section className="loading-card">

                        <div className="spinner" />

                        <h2>Загрузка…</h2>

                        <p>
                            Получаем текущую дату с сервера.
                        </p>

                    </section>

                ) : todayError ? (

                    <section className="error-card">

                        <h2>Ошибка загрузки</h2>

                        <p>{todayError}</p>

                        <button
                            className="button button-primary"
                            onClick={() =>
                                setTodayRetry(value => value + 1)
                            }
                        >
                            Повторить
                        </button>

                    </section>

                ) : today && selectedDate ? (

                    <>

                        <section className="booking-grid">

                            <Calendar
                                month={currentMonth}
                                year={currentYear}
                                selectedDate={selectedDate}
                                today={today}
                                onDayClick={handleDayClick}
                                onPrevMonth={() => changeMonth(-1)}
                                onNextMonth={() => changeMonth(1)}
                            />

                            <TimeSlots
                                selectedDate={selectedDate}
                                slots={slots}
                                selectedTime={selectedTime}
                                onTimeClick={handleTimeClick}
                                loading={slotsLoading}
                                error={slotsError}
                                onRetry={() =>
                                    setSlotsRetry(value => value + 1)
                                }
                            />

                        </section>

                        <BookingBottomBar
                            selectedDate={selectedDate}
                            selectedTime={
                                slotsLoading || slotsError
                                    ? null
                                    : selectedTime
                            }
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

                    </>

                ) : null}

            </main>

            <Footer />

        </>
    );
}
