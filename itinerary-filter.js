// Pure visibility rules for the itinerary page (also loaded by Node tests).
(function (root) {
    const SPECIAL_TYPE = 'Special Ticketed Event'; // showtime type used for after-hours party performances

    // A show is "special" if any of its showtimes is a ticketed-event performance
    // (e.g. Mickey's Very Merry Christmas Party). Those are only on party nights.
    const isSpecialShowtime = st => (st?.type || '') === SPECIAL_TYPE;

    // Special shows always display; everything else is hidden unless the toggle is on
    // or it is a non-meet show with at most maxTimes performances.
    function isVisible(show, includeAll, maxTimes) {
        if (show.special) return true;
        return includeAll || (!show.meet && show.times.length <= maxTimes);
    }

    // "2026-10-24T14:30:00-04:00" -> "2:30 PM" (park-local clock time, independent of viewer timezone)
    function clock(iso) {
        const m = /T(\d{2}):(\d{2})/.exec(iso || '');
        if (!m) return null;
        const h = +m[1];
        return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
    }

    // Meets and roaming entertainment (e.g. Merry Menagerie) come as 'Operating' windows,
    // so those show start–end; performances show the start time only.
    function timeLabel(st) {
        const start = clock(st?.startTime);
        if (!start || st.type !== 'Operating') return start;
        const end = clock(st.endTime);
        return end && end !== start ? `${start} – ${end}` : start;
    }

    const api = { SPECIAL_TYPE, isSpecialShowtime, isVisible, timeLabel };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ItineraryFilter = api;
})(typeof self !== 'undefined' ? self : this);
