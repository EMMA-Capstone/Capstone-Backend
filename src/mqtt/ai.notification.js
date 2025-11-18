export function evaluateCompostStatus({
                                   pH,
                                   temperature,
                                   moisture,
                                   methane, // ppm
                                   co // ppm
                               }) {
    const levels = {
        OK: 0,
        CAUTION: 1,
        DANGER: 2,
    };

    const sensorIssues = [];

    const evaluate = (value, okRange, cautionRange) => {
        if (value >= okRange[0] && value <= okRange[1]) return "OK";
        if ((value >= cautionRange[0] && value < okRange[0]) || (value > okRange[1] && value <= cautionRange[1])) {
            return "CAUTION";
        }
        return "DANGER";
    };

    const sensorStatus = {
        pH: evaluate(pH, [5.5, 8], [5, 8.5]),
        temperature: evaluate(temperature, [40, 60], [35, 65]),
        moisture: evaluate(moisture, [45, 65], [40, 70]),
        methane: evaluate(methane, [0, 50], [50, 500]),
        co: evaluate(co, [0, 9], [9, 35]),
    };

    let worstStatus = "OK";
    for (const [sensor, status] of Object.entries(sensorStatus)) {
        if (levels[status] > levels[worstStatus]) worstStatus = status;
        if (status !== "OK") sensorIssues.push(sensor);
    }

    const title =
        worstStatus === "OK"
            ? "Compost status: Good"
            : worstStatus === "CAUTION"
                ? "Compost needs attention"
                : "Compost alarm";

    // Build a better user-friendly status message:
    let statusMessage;
    if (worstStatus === "OK") {
        statusMessage = "Everything looks good. Your compost is healthy and active.";
    } else {
        const issueList = sensorIssues
            .map((s) => s.toUpperCase())
            .join(", ");
        statusMessage =
            worstStatus === "DANGER"
                ? `Critical issue detected with ${issueList}. Immediate action needed.`
                : `Some parameters like ${issueList} are slightly off. Consider mixing the pile, adjusting moisture or adding materials.`;
    }

    return { title, message: statusMessage };
}
