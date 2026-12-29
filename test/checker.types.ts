import {createChecker, extendChecker} from '../lib/checker.js';
import {instrument, getCoverage} from '../lib/instrument.js';
import {report} from '../lib/report.js';
import {whenTestsEnds} from '../lib/when-tests-ends.js';

const is = createChecker(['+: a -> +']);
is({
    a: 1,
});

instrument([], (a: unknown) => Boolean(a))({});
report(getCoverage());
whenTestsEnds();

extendChecker(
    createChecker,
    {
        instrumentName: 'HELLO',
    },
)(['+: a -> +']);
