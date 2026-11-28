/*
 * SPDX-FileCopyrightText: 2025 Cas Dijkman
 *
 * SPDX-License-Identifier: GPL-3.0-only
 */

const validTypeOfs = new Set([
  'undefined',
  'object',
  'boolean',
  'number',
  'bigint',
  'string',
  'symbol',
  'function',
]);

export class Assertion {
  readonly #value;
  readonly #descriptions;
  #invert = false;
  to;
  be;
  throw;

  constructor({ value, description }: { value: any; description?: string }) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    this.#value = value;
    this.#descriptions = [
      ...(typeof description === 'string' ? [description] : []),
    ];

    this.to = this;
    this.be = {
      a: this.#expectToBeA.bind(this),
      an: this.#expectToBeA.bind(this),
      typeOf: this.#expectToBeATypeOf.bind(this),
      instanceOf: this.#expectToBeAnInstanceOf.bind(this),
      true: this.#expectToBeTrue.bind(this),
      truthy: this.#expectToBeTruthy.bind(this),
      false: this.#expectToBeFalse.bind(this),
      falsy: this.#expectToBeFalsy.bind(this),
      // eslint-disable-next-line @typescript-eslint/naming-convention
      NaN: this.#expectToBeNaN.bind(this),
    };
    this.throw = this.#expectToThrow.bind(this);
  }

  #addDescription({
    type,
    expected,
    got,
    skipInversion = false,
  }: {
    type?: string;
    expected: any;
    got?: any;
    skipInversion?: boolean;
  }) {
    this.#descriptions.push(
      ''
        .concat(!skipInversion && this.#invert ? "Didn't expect" : 'Expected')
        .concat(type ? ` ${type}` : '')
        .concat(` ${valueToStringSafe(expected)},`)
        .concat(` got ${valueToStringSafe(got ?? this.#value)}`),
    );
  }

  #expectToBeA(expected: any) {
    return typeof expected === 'string'
      ? this.#expectToBeATypeOf(expected)
      : this.#expectToBeAnInstanceOf(expected);
  }

  #expectToBeAnInstanceOf(expected: any) {
    return this.#execute(() => {
      this.#addDescription({
        type: 'instanceof',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        expected: expected?.name ?? expected,
      });
      return this.#value instanceof expected;
    });
  }

  // eslint-disable-next-line @typescript-eslint/naming-convention
  #expectToBeATypeOf(expected: string) {
    return this.#execute(() => {
      this.#addDescription({ type: 'typeof', expected });

      console.assert(validTypeOfs.has(expected), 'unknown typeof value');

      return typeof this.#value === expected;
    });
  }

  #expectToBeTrue() {
    return this.#execute(() => {
      this.#addDescription({ expected: 'true' });
      return this.#value === true;
    });
  }

  #expectToBeTruthy() {
    return this.#execute(() => {
      this.#addDescription({ expected: 'truthy value' });
      return Boolean(this.#value);
    });
  }

  #expectToBeFalse() {
    return this.#execute(() => {
      this.#addDescription({ expected: 'false' });
      return this.#value === false;
    });
  }

  #expectToBeFalsy() {
    return this.#execute(() => {
      this.#addDescription({ expected: 'falsy value' });
      return !this.#value;
    });
  }

  #expectToBeNaN() {
    return this.#execute(() => {
      this.#addDescription({ expected: 'not a number (NaN)' });
      return Number.isNaN(this.#value);
    });
  }

  #expectToThrow() {
    return this.#execute(() => {
      let didThrow = false;
      let isNoFunction = false;
      try {
        if (typeof this.#value !== 'function') {
          isNoFunction = true;
          throw new Error('Value must be a function');
        }

        (this.#value as (...arguments_: unknown[]) => unknown)();
      } catch {
        didThrow = true;
      }

      if (isNoFunction) {
        this.#addDescription({
          skipInversion: true,
          expected: 'a function',
          got: 'not a function',
        });

        // Return `#invert` so that #execute will always return false
        return this.#invert;
      }

      this.#addDescription({
        expected: 'to throw',
        got: this.#invert ? 'a throw' : 'no throw',
      });

      return didThrow;
    });
  }

  #execute(predicate: () => any) {
    const wasSuccess = Boolean(this.#invert ? !predicate() : predicate());
    const description =
      this.#descriptions.length > 0
        ? this.#descriptions.join('. ').concat('.')
        : 'No description';
    console.assert(wasSuccess, description);
    return wasSuccess;
  }

  invertPredicate() {
    this.#invert = true;
    return this;
  }

  equal(expected: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    this.#addDescription({ expected });
    if ([expected, this.#value].some((x) => typeof x === 'symbol')) {
      this.#descriptions.push('Symbols are always unique');
    }

    return this.#execute(() => this.#value === expected);
  }
}

function valueToStringSafe(value: any) {
  const stringValue = String(value);
  if (stringValue === '') {
    return '<empty string>';
  }

  console.assert(
    Boolean(stringValue),
    'could not convert value to string',
    value,
  );
  return stringValue || 'unknown';
}

export function describe(description: string) {
  return {
    expect: (value: any) => expect(value, { description }),
  };
}

type AssertionProxy = {
  not: Assertion;
} & Assertion;

export function expect(
  value: any,
  options?: {
    description?: string;
  },
): AssertionProxy {
  const assertionInstance = new Assertion({
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    value,
    description: options?.description,
  });

  const proxyHandler = {
    get(target: Assertion, property: string, receiver: any) {
      const assertionValue = Reflect.get(
        target,
        property,
        receiver,
      ) as Assertion;
      return property === 'not' ? target.invertPredicate() : assertionValue;
    },
  };

  return new Proxy(assertionInstance, proxyHandler) as AssertionProxy;
}
