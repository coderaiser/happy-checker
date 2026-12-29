# happy-checker [![License][LicenseIMGURL]][LicenseURL] [![NPM version][NPMIMGURL]][NPMURL] [![Build Status][BuildStatusIMGURL]][BuildStatusURL]

[NPMIMGURL]: https://img.shields.io/npm/v/happy-checker.svg?style=flat&longCache=true
[NPMURL]: https://npmjs.org/package/happy-checker "npm"
[BuildStatusURL]: https://github.com/coderaiser/happy-checker/actions?query=workflow%3A%22Node+CI%22 "Build Status"
[BuildStatusIMGURL]: https://github.com/coderaiser/happy-checker/workflows/Node%20CI/badge.svg
[LicenseIMGURL]: https://img.shields.io/badge/license-MIT-317BF9.svg?style=flat
[LicenseURL]: https://tldrlegal.com/license/mit-license "MIT License"

DSL to check objects, with coverage of checkers. Used by [`@putout/type-checker`](https://github.com/coderaiser/putout/tree/master/packages/type-checker#readme).

## Install

```
npm i happy-checker
```

## API

```js
import {createChecker} from 'happy-checker';

const check = createChecker([
    ['-: user.blocked -> +'],
    ['+: user.age', '>=', 18],
]);

check({
    user: {
        age: 20,
    },
});
// returns
true;
```

## Coverage

To check coverage set `TYPE_CHECK=1` when running tests, and call `whenTestsEnds` at the end:

```js
import {callWhenTestsEnds} from 'supertape';
import {whenTestsEnds} from 'happy-checker/when-tests-ends';

callWhenTestsEnds('TYPE_CHECK', whenTestsEnds);
```

## Extending

`happy-checker` knows nothing about types. Use `extendChecker(createChecker, options)` to build a checker on top of it. For example, pass `equal` to check type names:

```js
import {createChecker, extendChecker} from 'happy-checker';

const createMyChecker = extendChecker(createChecker, {
    equal: (not, value, name) => not ? name !== typeof value : name === typeof value,
});

const isString = createMyChecker(['+: -> string']);

isString('hello');
// returns
true;
```

An extended checker can be extended again. Coverage points to the code which calls the outermost one.

Options:

- `equal(not, value, typeName)`: compares a value with a type name, required when checkers contain type names;
- `call(fn, value, options)`: calls a function checker;
- `instrumentName`: environment variable which enables coverage, `TYPE_CHECK` by default.

Options passed to an extended checker win over the options of `extendChecker`.

## License

MIT
