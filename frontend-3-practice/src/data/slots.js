
export const AVAILABLE_TIMES = [
    "10:00", "11:00", "12:00",
    "13:00", "14:00", "15:00"
];

export function getSlotsForDate(date) {
    const day = date.getDate();

    if (day === 5) {
        return AVAILABLE_TIMES.map(time => ({
            time,
            occupied: true
        }));
    }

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
            time,
            occupied:
                occupiedTimes.includes(time) ||
                slotDate <= now
        };
    });
}
