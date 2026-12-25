const test = require('node:test');
const assert = require('node:assert');
const { parkDate, groupFuture } = require('../schedule-data.js');

test('parkDate stays on the Florida day after UTC has rolled over', () => {
    const evening = new Date('2026-12-25T01:30:00Z'); // 8:30 PM Dec 24 in Florida
    assert.strictEqual(parkDate(0, evening), '2026-12-24');
    assert.strictEqual(parkDate(1, evening), '2026-12-25');
    assert.strictEqual(parkDate(6, evening), '2026-12-30');
});

test('parkDate offsets cross a year boundary and a DST change', () => {
    assert.strictEqual(parkDate(1, new Date('2026-12-31T17:00:00Z')), '2027-01-01');
    assert.strictEqual(parkDate(1, new Date('2026-11-01T03:30:00Z')), '2026-11-01');
});

test('groupFuture keeps only days after today up to the last date', () => {
    const item = date => ({ date, park: 'EPCOT' });
    const out = groupFuture(['2026-12-24', '2026-12-25', '2026-12-30', '2026-12-31'].map(item), '2026-12-24', '2026-12-30');
    assert.deepStrictEqual(Object.keys(out), ['2026-12-25', '2026-12-30']);
    assert.deepStrictEqual(groupFuture([], '2026-12-24', '2026-12-30'), {});
});
