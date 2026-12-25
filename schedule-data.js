// Pure date and schedule-grouping rules for the Lightning Lane page (also loaded by Node tests).
(function (root) {
    const TZ = 'America/New_York'; // all four WDW parks

    // YYYY-MM-DD in park time, offset by whole days. UTC would roll over at 7 or 8 PM in Florida.
    function parkDate(offsetDays = 0, now = new Date()) {
        const today = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(now);
        const d = new Date(`${today}T12:00:00Z`);
        d.setUTCDate(d.getUTCDate() + offsetDays);
        return d.toISOString().slice(0, 10);
    }

    // { date: { park: [items] } } for the days after today, up to maxDays ahead.
    function groupFuture(items, today, lastDate) {
        const grouped = {};
        for (const item of items) {
            if (item.date <= today || item.date > lastDate) continue; // today is handled live
            ((grouped[item.date] ??= {})[item.park] ??= []).push(item);
        }
        return grouped;
    }

    const api = { parkDate, groupFuture };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ScheduleData = api;
})(typeof self !== 'undefined' ? self : this);
