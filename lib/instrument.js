const not = (fn) => (...a) => !fn(...a);
const CHECKER = decodeURI(new URL('./checker.js', import.meta.url).pathname);

const isInner = (line) => line
    .replaceAll('\\', '/')
    .includes(`${CHECKER}:`);

const parseCallLocation = ({stack}) => {
    const [, ...lines] = stack.split('\n');
    
    return lines.find(not(isInner));
};

const createTrace = (caller) => {
    const trace = {};
    Error.captureStackTrace(trace, caller);
    
    return trace;
};

export const getEnv = ({process} = globalThis) => process?.env || {};

const Coverage = new Map();
const DEPENDENCY = /[\\/]node_modules[\\/]/;

const isOwn = (location) => !location.includes('checker.spec.js') && !DEPENDENCY.test(location);

export const instrument = (typeNames, fn, overrides = {}) => {
    const {
        env = getEnv(),
        coverage = Coverage,
        instrumentName = 'TYPE_CHECK',
        caller = instrument,
        createError = createTrace,
    } = overrides;
    
    const location = parseCallLocation(createError(caller));
    const on = env[instrumentName];
    const covered = new Set();
    
    if (on && !location)
        throw Error(`☝️Cannot find where checker was created: Bun drops the frame of a function which ends with a call, assign the result of 'createChecker' to a variable before 'return'`);
    
    if (on && isOwn(location))
        coverage.set(location, {
            covered,
            typeNames,
        });
    
    return (path, options) => {
        const [index, result] = fn(path, options);
        
        if (on && index !== Infinity)
            covered.add(index);
        
        return result;
    };
};

export const getCoverage = () => Coverage;
