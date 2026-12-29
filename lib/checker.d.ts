type Checker = (path: unknown, options?: Record<string, unknown>) => boolean;
type CheckerOverride = {
    instrumentCoverage?: (typeNames: unknown[], fn: Checker, overrides?: Record<string, unknown>) => Checker;
    instrumentName?: string;
    caller?: (...args: never[]) => unknown;
    incStackIndex?: number;
    equal?: (not: string, value: unknown, typeName: string) => boolean;
    call?: (fn: (...args: unknown[]) => unknown, value: unknown, options?: Record<string, unknown>) => unknown;
    [key: string]: unknown;
};

export function extendChecker(create: typeof createChecker, options: CheckerOverride): typeof createChecker;

export function createChecker(typeNames: unknown[], overrides?: CheckerOverride): Checker;

