import {
  calculatePace,
  calculateTime,
  calculateDistance,
} from '../src/calculator';
import {DistanceUnit} from '../src/types/distance';

type PaceTestCase = {
  name: string;
  input: Parameters<typeof calculatePace>[0];
  expected: ReturnType<typeof calculatePace>;
};

const paceTestCases: PaceTestCase[] = [
  {
    name: 'sub 20 5K pace',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 5},
      time: {minutes: 19, seconds: 59},
    },
    expected: {
      hours: 0,
      minutes: 3,
      seconds: 59,
      milliseconds: 800,
      unit: DistanceUnit.Kilometres,
    },
  },
  {
    name: 'sub 40 10K pace',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 10},
      time: {minutes: 39, seconds: 59},
    },
    expected: {
      hours: 0,
      minutes: 3,
      seconds: 59,
      milliseconds: 900,
      unit: DistanceUnit.Kilometres,
    },
  },
  {
    name: 'sub 90 half marathon pace',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 21.1},
      time: {hours: 1, minutes: 29, seconds: 59},
    },
    expected: {
      hours: 0,
      minutes: 4,
      seconds: 15,
      milliseconds: 877,
      unit: DistanceUnit.Kilometres,
    },
  },
  {
    name: 'sub 3 marathon pace',
    input: {
      distance: {distanceUnit: DistanceUnit.Miles, distanceValue: 26.2},
      time: {hours: 2, minutes: 59, seconds: 59},
    },
    expected: {
      hours: 0,
      minutes: 6,
      seconds: 52,
      milliseconds: 176,
      unit: DistanceUnit.Miles,
    },
  },
];

type PaceErrorTestCase = {
  name: string;
  input: Parameters<typeof calculatePace>[0];
  error: string;
};

const paceErrorTestCases: PaceErrorTestCase[] = [
  {
    name: 'negative time input calculation throws error',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 21.1},
      time: {hours: 1, minutes: -29, seconds: 59},
    },
    error: 'Time values cannot be negative.',
  },
  {
    name: 'no time input calculation throws error',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 21.1},
      time: {},
    },
    error: 'At least one time value must be greater than zero.',
  },
  {
    name: 'invalid distance input calculation throws error',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: -5.4},
      time: {minutes: 6},
    },
    error: 'Distance value must be greater than zero.',
  },
];

type TimeTestCase = {
  name: string;
  input: Parameters<typeof calculateTime>[0];
  expected: ReturnType<typeof calculateTime>;
};

const timeTestCases: TimeTestCase[] = [
  {
    name: '20 min 5K time',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 5},
      pace: {minutes: 4, unit: DistanceUnit.Kilometres},
    },
    expected: {
      hours: 0,
      minutes: 20,
      seconds: 0,
      milliseconds: 0,
    },
  },
  {
    name: 'sub 40 min 10K time',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 10},
      pace: {
        minutes: 3,
        seconds: 59,
        milliseconds: 999,
        unit: DistanceUnit.Kilometres,
      },
    },
    expected: {
      hours: 0,
      minutes: 39,
      seconds: 59,
      milliseconds: 990,
    },
  },
  {
    name: 'sub 90 min half marathon time',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: 21.1},
      pace: {
        minutes: 4,
        seconds: 15,
        milliseconds: 0,
        unit: DistanceUnit.Kilometres,
      },
    },
    expected: {
      hours: 1,
      minutes: 29,
      seconds: 40,
      milliseconds: 500,
    },
  },
  {
    name: 'sub 3 hour marathon time',
    input: {
      distance: {distanceUnit: DistanceUnit.Miles, distanceValue: 26.2},
      pace: {
        minutes: 6,
        seconds: 52,
        unit: DistanceUnit.Miles,
      },
    },
    expected: {
      hours: 2,
      minutes: 59,
      seconds: 54,
      milliseconds: 400,
    },
  },
];

type TimeErrorTestCase = {
  name: string;
  input: Parameters<typeof calculateTime>[0];
  error: string;
};

const timeErrorTestCases: TimeErrorTestCase[] = [
  {
    name: 'no pace input for time calculation throws error',
    input: {
      distance: {distanceUnit: DistanceUnit.Miles, distanceValue: 26.2},
      pace: {unit: DistanceUnit.Miles},
    },
    error: 'At least one pace time value must be greater than zero.',
  },
  {
    name: 'negative pace input for time calculation throws error',
    input: {
      distance: {distanceUnit: DistanceUnit.Miles, distanceValue: 26.2},
      pace: {milliseconds: -1, unit: DistanceUnit.Miles},
    },
    error: 'Pace time values cannot be negative.',
  },
  {
    name: 'invalid distance input calculation throws error',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometres, distanceValue: -5.4},
      pace: {unit: DistanceUnit.Miles, minutes: 5},
    },
    error: 'Distance value must be greater than zero.',
  },
];

type DistanceTestCase = {
  name: string;
  input: Parameters<typeof calculateDistance>[0];
  expected: ReturnType<typeof calculateDistance>;
};

const distanceTestCases: DistanceTestCase[] = [
  {
    name: '20 min at 4.00 min/k distance',
    input: {
      pace: {minutes: 4, unit: DistanceUnit.Kilometres},
      time: {minutes: 20},
    },
    expected: {
      distanceValue: 5,
      distanceUnit: DistanceUnit.Kilometres,
    },
  },
  {
    name: '40 min at 3.59 min/km distance',
    input: {
      pace: {
        minutes: 3,
        seconds: 59,
        milliseconds: 999,
        unit: DistanceUnit.Kilometres,
      },
      time: {minutes: 40},
    },
    expected: {
      distanceValue: 10,
      distanceUnit: DistanceUnit.Kilometres,
    },
  },
  {
    name: '90 min at 6.52 min/m distance',
    input: {
      pace: {
        minutes: 6,
        seconds: 52,
        milliseconds: 0,
        unit: DistanceUnit.Miles,
      },
      time: {hours: 1, minutes: 30},
    },
    expected: {
      distanceValue: 13.11,
      distanceUnit: DistanceUnit.Miles,
    },
  },
  {
    name: '6.52 min/mile for 6.52 time distance',
    input: {
      pace: {
        minutes: 6,
        seconds: 52,
        milliseconds: 0,
        unit: DistanceUnit.Miles,
      },
      time: {hours: 0, minutes: 6, seconds: 52},
    },
    expected: {
      distanceValue: 1,
      distanceUnit: DistanceUnit.Miles,
    },
  },
];

type DistanceErrorTestCase = {
  name: string;
  input: Parameters<typeof calculateDistance>[0];
  error: string;
};

const distanceErrorTestCases: DistanceErrorTestCase[] = [
  {
    name: 'no pace input for distance calculation throws error',
    input: {
      pace: {
        unit: DistanceUnit.Miles,
      },
      time: {hours: 0, minutes: 6, seconds: 52},
    },
    error: 'At least one pace time value must be greater than zero.',
  },
  {
    name: 'invalid pace unit for distance calculation throws error',
    input: {
      pace: {
        minutes: 6,
        // @ts-expect-error: purposely invalid unit
        unit: 'invalid_unit',
      },
      time: {hours: 0, minutes: 6, seconds: 52},
    },
    error: 'Invalid distance unit provided.',
  },
  {
    name: 'invalid time for distance calculation throws error',
    input: {
      time: {hours: -1, minutes: 6, seconds: 52},
      pace: {unit: DistanceUnit.Miles, minutes: 5},
    },
    error: 'Time values cannot be negative.',
  },
];

// Parameterized tests for calculatePace
describe('calculatePace', () => {
  test.each(paceTestCases)('%s', ({name, input, expected}) => {
    expect(calculatePace(input)).toStrictEqual(expected);
  });

  test.each(paceErrorTestCases)('%s', ({name, input, error}) => {
    expect(() => calculatePace(input)).toThrow(error);
  });
});

// Parameterized tests for calculateTime
describe('calculateTime', () => {
  test.each(timeTestCases)('%s', ({name, input, expected}) => {
    expect(calculateTime(input)).toStrictEqual(expected);
  });

  test.each(timeErrorTestCases)('%s', ({name, input, error}) => {
    expect(() => calculateTime(input)).toThrow(error);
  });
});

// Parameterized tests for calculateDistance
describe('calculateDistance', () => {
  test.each(distanceTestCases)('%s', ({name, input, expected}) => {
    expect(calculateDistance(input)).toStrictEqual(expected);
  });

  test.each(distanceErrorTestCases)('%s', ({name, input, error}) => {
    expect(() => calculateDistance(input)).toThrow(error);
  });
});
