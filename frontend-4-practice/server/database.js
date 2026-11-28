
const today = new Date();

export const database = {
    today: {
        day: today.getDate(),
        month: today.getMonth(),
        year: today.getFullYear()
    },

    // Слоты для четных дней
    slotsEvenDay: [
        { time: "10:00", available: true },
        { time: "11:00", available: false },
        { time: "12:00", available: true },
        { time: "13:00", available: false },
        { time: "14:00", available: true },
        { time: "15:00", available: true }
    ],

    // Слоты для нечетных дней
    slotsOddDay: [
        { time: "10:00", available: false },
        { time: "11:00", available: true },
        { time: "12:00", available: true },
        { time: "13:00", available: true },
        { time: "14:00", available: false },
        { time: "15:00", available: true }
    ]
};

export default database;
