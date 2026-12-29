# happy-checker [![NPM version][NPMIMGURL]][NPMURL]

[NPMIMGURL]: https://img.shields.io/npm/v/happy-checker.svg?style=flat&longCache=true
[NPMURL]: https://npmjs.org/package/happy-checker "npm"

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

`happy-checker` knows nothing about types. To check type names, pass `equal`:

```js
const check = createChecker(['+: -> string'], {
    equal: (not, value, name) => not ? name !== typeof value : name === typeof value,
});
```

## Coverage

To check coverage set `TYPE_CHECK=1` when running tests, and call `whenTestsEnds` at the end:

```js
import {callWhenTestsEnds} from 'supertape';
import {whenTestsEnds} from 'happy-checker/when-tests-ends';

callWhenTestsEnds('TYPE_CHECK', whenTestsEnds);
```

## License

MIT
