import {jessy} from 'jessy';
import {instrument as _instrument} from './instrument.js';
import {parseOperation, parseTypeNames} from './parsers.js';

const isString = (a) => typeof a === 'string';
const isFn = (a) => typeof a === 'function';

const SKIP = [
    Infinity,
    false,
];

const callWithOptions = (fn, a, options) => fn(a, options);

export const extendChecker = (create, options) => {
    const extended = (typeNames, overrides = {}) => {
        const checker = create(typeNames, {
            caller: extended,
            ...options,
            ...overrides,
        });
        
        return checker;
    };
    
    return extended;
};

export const createChecker = (typeNames, overrides = {}) => {
    const {
        instrumentCoverage = _instrument,
        equal,
        call = callWithOptions,
    } = overrides;
    
    const tuples = parseTypeNames(typeNames);
    const checkers = [];
    const results = new Set();
    
    for (const [operation, typeName] of tuples) {
        const [result, selector, not] = parseOperation(operation);
        results.add(result);
        checkers.push({
            result,
            selector,
            not,
            typeName,
        });
    }
    
    validateResults(results);
    validateTypeNames(checkers, equal);
    
    const match = ({typeName, not}, value, options) => {
        if (!value && not)
            return true;
        
        if (isString(typeName))
            return Boolean(value) && equal(not, value, typeName);
        
        if (!isFn(typeName))
            return false;
        
        const result = call(typeName, value, options);
        
        return not ? !result : Boolean(result);
    };
    
    const checker = (path, options) => {
        for (const [index, current] of checkers.entries()) {
            const {result, selector} = current;
            const value = selector ? jessy(selector, path) : path;
            
            if (match(current, value, options))
                return [index, result];
        }
        
        return SKIP;
    };
    
    const instrumented = instrumentCoverage(typeNames, checker, {
        caller: createChecker,
        ...overrides,
    });
    
    return instrumented;
};

function validateResults(results) {
    if (!results.has(true))
        throw Error(`☝️Looks like type checker missing successful route ('+'), it will always fail`);
}

function validateTypeNames(checkers, equal) {
    for (const {typeName} of checkers) {
        if (!isString(typeName))
            continue;
        
        if (typeName.includes(':'))
            throw Error(`☝️Looks like typeName includes ':', most likely you forget the arrow: ' -> '`);
        
        if (!equal)
            throw Error(`☝️Looks like '${typeName}' is a type name, pass 'equal' to check types`);
    }
}
