import {createChecker} from '../lib/checker.js';

// THROWS Expected 1-2 arguments, but got 0.
createChecker();

// THROWS Argument of type 'number' is not assignable to parameter of type 'unknown[]'.
createChecker(1);
