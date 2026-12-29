import {test, stub} from 'supertape';
import {tryCatch} from 'try-catch';
import {createChecker, extendChecker} from './checker.js';

test('happy-checker: function', (t) => {
    const is = createChecker([({a}) => a]);
    const result = is({
        a: 1,
    });
    
    t.ok(result);
    t.end();
});

test('happy-checker: options', (t) => {
    const is = createChecker([(a, {b}) => b]);
    
    t.ok(is({}, {
        b: true,
    }));
    t.end();
});

test('happy-checker: boolean: +', (t) => {
    const is = createChecker(['+: a.b -> +']);
    const result = is({
        a: {
            b: 1,
        },
    });
    
    t.ok(result);
    t.end();
});

test('happy-checker: boolean: -', (t) => {
    const is = createChecker(['+: a.b -> -']);
    const result = is({});
    
    t.ok(result);
    t.end();
});

test('happy-checker: not: function', (t) => {
    const is = createChecker([
        ['+: a -> !', Boolean],
    ]);
    
    const result = is({
        a: 1,
    });
    
    t.notOk(result);
    t.end();
});

test('happy-checker: not a function, not a string', (t) => {
    const is = createChecker([1]);
    const result = is({});
    
    t.notOk(result);
    t.end();
});

test('happy-checker: comparison', (t) => {
    const is = createChecker([
        ['-: length', '<', 2],
        ['+: length', '>=', 2],
    ]);
    
    const result = is([1, 2]);
    
    t.ok(result);
    t.end();
});

test('happy-checker: type name without equal', (t) => {
    const [error] = tryCatch(createChecker, ['Program']);
    
    t.equal(error.message, `☝️Looks like 'Program' is a type name, pass 'equal' to check types`);
    t.end();
});

test('happy-checker: equal', (t) => {
    const equal = stub().returns(true);
    const is = createChecker(['+: -> hello'], {
        equal,
    });
    
    is('world');
    
    t.calledWith(equal, ['', 'world', 'hello']);
    t.end();
});

test('happy-checker: equal: no value', (t) => {
    const equal = stub().returns(true);
    const is = createChecker(['+: a -> hello'], {
        equal,
    });
    
    const result = is({});
    
    t.notOk(result);
    t.end();
});

test('happy-checker: call', (t) => {
    const fn = () => false;
    const call = stub().returns(true);
    
    const is = createChecker([fn], {
        call,
    });
    
    is('a', {});
    
    const args = [fn, 'a', {}];
    
    t.calledWith(call, args);
    t.end();
});

test('happy-checker: no successful route', (t) => {
    const [error] = tryCatch(createChecker, ['-: a -> +']);
    
    t.match(error.message, 'missing successful route');
    t.end();
});

test('happy-checker: no arrow', (t) => {
    const [error] = tryCatch(createChecker, ['+: ClassDeclaration']);
    
    t.match(error.message, 'forget the arrow');
    t.end();
});

test('happy-checker: not: not "!"', (t) => {
    const [error] = tryCatch(createChecker, [
        ['+: -> a.b', '=', 'c'],
    ]);
    
    t.match(error.message, `it must be empty or '!'`);
    t.end();
});

test('happy-checker: tuple of one', (t) => {
    const is = createChecker([
        ['+: a -> +'],
    ]);
    
    const result = is({
        a: 1,
    });
    
    t.ok(result);
    t.end();
});

test('happy-checker: not: type name', (t) => {
    const equal = stub().returns(true);
    const is = createChecker(['+: -> !hello'], {
        equal,
    });
    
    is('world');
    
    t.calledWith(equal, ['!', 'world', 'hello']);
    t.end();
});

test('happy-checker: comparison: function', (t) => {
    const getMax = (a, {max}) => max;
    const is = createChecker([
        ['+: length', '>', getMax],
    ]);
    
    t.ok(is([1, 2], {
        max: 1,
    }));
    t.end();
});

test('happy-checker: extendChecker: options', (t) => {
    const equal = stub().returns(true);
    const create = extendChecker(createChecker, {
        equal,
    });
    
    create(['+: -> hello'])('world');
    
    t.calledWith(equal, ['', 'world', 'hello']);
    t.end();
});

test('happy-checker: extendChecker: overrides win', (t) => {
    const create = stub();
    const extended = extendChecker(create, {
        instrumentName: 'A',
    });
    
    extended(['+: a -> +'], {
        instrumentName: 'B',
    });
    
    const args = [
        ['+: a -> +'], {
            caller: extended,
            instrumentName: 'B',
        },
    ];
    
    t.calledWith(create, args);
    t.end();
});
