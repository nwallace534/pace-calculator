import {DistanceUnit} from '../src/types';
import {validateDistance, validatePace, validateTime} from '../src/validation';

describe('validateTime', () => {
  const errorCases = [
    {
      hours: -1,
      minutes: 0,
      seconds: 0,
      milliseconds: 0,
      error: 'Time values cannot be negative.',
    },
    {
      hours: 0,
      minutes: -1,
      seconds: 0,
      milliseconds: 0,
      error: 'Time values cannot be negative.',
    },
    {
      hours: 0,
      minutes: 0,
      seconds: -1,
      milliseconds: 0,
      error: 'Time values cannot be negative.',
    },
    {
      hours: 0,
      minutes: 0,
      seconds: 0,
      milliseconds: -1,
      error: 'Time values cannot be negative.',
    },
    {
      hours: 0,
      minutes: 0,
      seconds: 0,
      milliseconds: 0,
      error: 'At least one time value must be greater than zero.',
    },
    // Partial objects
    {minutes: -5, error: 'Time values cannot be negative.'},
    {seconds: 0, error: 'At least one time value must be greater than zero.'},
    {error: 'At least one time value must be greater than zero.'},
  ];

  errorCases.forEach((input, idx) => {
    it(`throws error for invalid time combination #${idx + 1}`, () => {
      // Remove the error property for the actual input
      const {error, ...timeInput} = input;
      expect(() => validateTime(timeInput)).toThrow(error);
    });
  });

  it('does not throw for valid time values', () => {
    expect(() => validateTime({hours: 1})).not.toThrow();
    expect(() => validateTime({minutes: 5})).not.toThrow();
    expect(() => validateTime({seconds: 30})).not.toThrow();
    expect(() => validateTime({milliseconds: 100})).not.toThrow();
    expect(() =>
      validateTime({hours: 0, minutes: 1, seconds: 0, milliseconds: 0}),
    ).not.toThrow();
  });
});

describe('validatePace', () => {
  it('does not throw for valid pace input', () => {
    expect(() =>
      validatePace({
        hours: 0,
        minutes: 5,
        seconds: 0,
        milliseconds: 0,
        unit: DistanceUnit.Kilometres,
      }),
    ).not.toThrow();
  });

  it('throws error for invalid time in pace', () => {
    expect(() =>
      validatePace({
        hours: -1,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
        unit: DistanceUnit.Miles,
      }),
    ).toThrow('Pace time values cannot be negative.');
  });

  it('throws error for no pace times in pace', () => {
    expect(() =>
      validatePace({
        unit: DistanceUnit.Miles,
      }),
    ).toThrow('At least one pace time value must be greater than zero.');
  });

  it('throws error for invalid distance unit in pace', () => {
    expect(() =>
      validatePace({
        hours: 0,
        minutes: 5,
        seconds: 0,
        milliseconds: 0,
        // @ts-expect-error: purposely invalid unit
        unit: 'invalid_unit',
      }),
    ).toThrow('Invalid distance unit provided.');
  });
});

describe('validateDistance', () => {
  it('does not throw for valid distance', () => {
    expect(() =>
      validateDistance({
        distanceValue: 5,
        distanceUnit: DistanceUnit.Kilometres,
      }),
    ).not.toThrow();
  });

  it('throws error for zero distance value', () => {
    expect(() =>
      validateDistance({
        distanceValue: 0,
        distanceUnit: DistanceUnit.Miles,
      }),
    ).toThrow('Distance value must be greater than zero.');
  });

  it('throws error for negative distance value', () => {
    expect(() =>
      validateDistance({
        distanceValue: -10,
        distanceUnit: DistanceUnit.Miles,
      }),
    ).toThrow('Distance value must be greater than zero.');
  });

  it('throws error for invalid distance unit', () => {
    expect(() =>
      validateDistance({
        distanceValue: 5,
        // @ts-expect-error: purposely invalid unit
        distanceUnit: 'invalid_unit',
      }),
    ).toThrow('Invalid distance unit provided.');
  });
});
