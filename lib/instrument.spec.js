import {test, stub} from 'supertape';
import {tryCatch} from 'try-catch';
import {createChecker, extendChecker} from './checker.js';
import {
    getCoverage,
    instrument,
    getEnv,
} from './instrument.js';

const createError = (file) => () => ({
    stack: `Error\n    at ${file}:1:1`,
});

test('happy-checker: instrument: getCoverage', (t) => {
    const hasFnBody = ({node}) => node.body.body.length;
    const isInsideExportDefaultWithBody = createChecker([
        ['+', hasFnBody],
    ]);
    
    const path = {
        type: 'FunctionDeclaration',
        node: {
            body: {
                body: [1],
            },
        },
    };
    
    isInsideExportDefaultWithBody(path);
    
    const coverage = getCoverage();
    
    t.ok(coverage instanceof Map);
    t.end();
});

test('happy-checker: instrument', (t) => {
    const typeNames = [
        '+: -> StringLiteral',
    ];
    
    const fn = stub().returns([1, true]);
    const coverage = new Map();
    
    const check = instrument(typeNames, fn, {
        coverage,
        env: {
            TYPE_CHECK: '1',
        },
        createError: createError('file:///app/lib/heading.js'),
    });
    
    const path = {};
    
    check(path);
    
    t.equal(coverage.size, 1);
    t.end();
});

test('happy-checker: instrument: skips checkers of dependencies', (t) => {
    const coverage = new Map();
    
    instrument([], () => [], {
        env: {
            TYPE_CHECK: '1',
        },
        coverage,
        createError: createError('file:///app/node_modules/happy-mark/lib/heading.js'),
    });
    
    t.equal(coverage.size, 0);
    t.end();
});

test('happy-checker: instrument: skips checkers of dependencies on windows', (t) => {
    const coverage = new Map();
    
    instrument([], () => [], {
        env: {
            TYPE_CHECK: '1',
        },
        coverage,
        createError: createError('C:\\app\\node_modules\\happy-mark\\lib\\heading.js'),
    });
    
    t.equal(coverage.size, 0);
    t.end();
});

test('happy-checker: instrument: getEnv: no process', (t) => {
    const result = getEnv({});
    const expected = {};
    
    t.deepEqual(result, expected);
    t.end();
});

test('happy-checker: instrument: getEnv', (t) => {
    const env = {
        TYPE_CHECK: '1',
    };
    
    const result = getEnv({
        process: {
            env,
        },
    });
    
    t.equal(result, env);
    t.end();
});

test('happy-checker: instrument: caller: points to the caller of wrapper', (t) => {
    const coverage = new Map();
    const wrapper = () => {
        const check = createChecker(['+: a -> +'], {
            coverage,
            caller: wrapper,
            env: {
                TYPE_CHECK: '1',
            },
        });
        
        return check;
    };
    
    wrapper();
    wrapper();
    
    t.equal(coverage.size, 2);
    t.end();
});

test('happy-checker: instrument: caller: createChecker by default', (t) => {
    const coverage = new Map();
    const create = () => {
        const check = createChecker(['+: a -> +'], {
            coverage,
            env: {
                TYPE_CHECK: '1',
            },
        });
        
        return check;
    };
    
    create();
    create();
    
    t.equal(coverage.size, 1);
    t.end();
});

test('happy-checker: extendChecker: coverage points to the caller of the outer wrapper', (t) => {
    const coverage = new Map();
    const inner = extendChecker(createChecker, {
        env: {
            TYPE_CHECK: '1',
        },
    });
    
    const outer = extendChecker(inner, {
        coverage,
    });
    
    outer(['+: a -> +']);
    outer(['+: a -> +']);
    
    t.equal(coverage.size, 2);
    t.end();
});

test('happy-checker: instrument: location: points to the line of createChecker call', (t) => {
    const coverage = new Map();
    const create = () => {
        const check = createChecker(['+: a -> +'], {
            coverage,
            env: {
                TYPE_CHECK: '1',
            },
        });
        
        return check;
    };
    
    create();
    const [location] = coverage.keys();
    
    t.match(location, 'instrument.spec.js');
    t.end();
});

test('happy-checker: extendChecker: location: nested: points outside of checker.js', (t) => {
    const coverage = new Map();
    const inner = extendChecker(createChecker, {
        env: {
            TYPE_CHECK: '1',
        },
    });
    
    const outer = extendChecker(inner, {
        coverage,
    });
    
    outer(['+: a -> +']);
    const [location] = coverage.keys();
    
    t.match(location, 'instrument.spec.js');
    t.end();
});

test('happy-checker: instrument: no location: throws', (t) => {
    const [error] = tryCatch(instrument, [], () => [], {
        env: {
            TYPE_CHECK: '1',
        },
        createError: () => ({
            stack: 'Error',
        }),
    });
    
    t.match(error.message, 'Cannot find where checker was created');
    t.end();
});
