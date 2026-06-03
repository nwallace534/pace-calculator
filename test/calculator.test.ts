import {
  calculatePace,
  calculateTime,
  calculateDistance,
  calculateSplits,
  getTimesForPace,
  getDistanceInAllUnits,
} from '../src/calculator';
import {DistanceUnit} from '../src/types/distance';

type TimeTestCase = {
  name: string;
  input: Parameters<typeof calculateTime>[0];
  expected: ReturnType<typeof calculateTime>;
};

const timeTestCases: TimeTestCase[] = [
  {
    name: '20 min 5K time',
    input: {
      distance: {distanceUnit: DistanceUnit.Kilometers, distanceValue: 5},
      pace: {minutes: 4, unit: DistanceUnit.Kilometers},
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
      distance: {distanceUnit: DistanceUnit.Kilometers, distanceValue: 10},
      pace: {
        minutes: 3,
        seconds: 59,
        milliseconds: 999,
        unit: DistanceUnit.Kilometers,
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
      distance: {distanceUnit: DistanceUnit.Kilometers, distanceValue: 21.1},
      pace: {
        minutes: 4,
        seconds: 15,
        milliseconds: 0,
        unit: DistanceUnit.Kilometers,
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
  {
    name: '100m sprint at 0.1 s/meter pace',
    input: {
      distance: {distanceUnit: DistanceUnit.Meters, distanceValue: 100},
      pace: {milliseconds: 100, unit: DistanceUnit.Meters},
    },
    expected: {
      hours: 0,
      minutes: 0,
      seconds: 10,
      milliseconds: 0,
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
      distance: {distanceUnit: DistanceUnit.Kilometers, distanceValue: -5.4},
      pace: {unit: DistanceUnit.Miles, minutes: 5},
    },
    error: 'Distance value must be greater than zero.',
  },
];

// Parameterized tests for calculateTime
describe('calculateTime', () => {
  test.each(timeTestCases)('$name', ({input, expected}) => {
    expect(calculateTime(input)).toStrictEqual(expected);
  });

  test.each(timeErrorTestCases)('$name', ({input, error}) => {
    expect(() => calculateTime(input)).toThrow(error);
  });
});

type DistanceTestCase = {
  name: string;
  input: Parameters<typeof calculateDistance>[0];
  expected: ReturnType<typeof calculateDistance>;
};

const distanceTestCases: DistanceTestCase[] = [
  {
    name: '20 min at 4.00 min/k distance',
    input: {
      pace: {minutes: 4, unit: DistanceUnit.Kilometers},
      time: {minutes: 20},
    },
    expected: {
      distanceValue: 5,
      distanceUnit: DistanceUnit.Kilometers,
    },
  },
  {
    name: '40 min at 3.59 min/km distance',
    input: {
      pace: {
        minutes: 3,
        seconds: 59,
        milliseconds: 999,
        unit: DistanceUnit.Kilometers,
      },
      time: {minutes: 40},
    },
    expected: {
      distanceValue: 10,
      distanceUnit: DistanceUnit.Kilometers,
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
  {
    name: '100m at 0.1 s/meter pace',
    input: {
      pace: {milliseconds: 100, unit: DistanceUnit.Meters},
      time: {seconds: 10},
    },
    expected: {
      distanceValue: 100,
      distanceUnit: DistanceUnit.Meters,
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

// Parameterized tests for calculateDistance
describe('calculateDistance', () => {
  test.each(distanceTestCases)('$name', ({input, expected}) => {
    expect(calculateDistance(input)).toStrictEqual(expected);
  });

  test.each(distanceErrorTestCases)('$name', ({input, error}) => {
    expect(() => calculateDistance(input)).toThrow(error);
  });
});

describe('getTimesForPace', () => {
  it('returns correct times for default standard distances with a given pace (min/km)', () => {
    const pace = {minutes: 4, unit: DistanceUnit.Kilometers};
    const result = getTimesForPace({pace});

    expect(result['5km']).toStrictEqual({
      hours: 0,
      minutes: 20,
      seconds: 0,
      milliseconds: 0,
    });
    expect(result['10km']).toStrictEqual({
      hours: 0,
      minutes: 40,
      seconds: 0,
      milliseconds: 0,
    });
    expect(result['13.1mi']).toMatchObject({
      hours: 1,
      minutes: 24,
      seconds: 19,
      milliseconds: 793,
    });
    expect(result['26.2mi']).toMatchObject({
      hours: 2,
      minutes: 48,
      seconds: 39,
      milliseconds: 586,
    });
  });

  it('returns correct times for custom standard distances', () => {
    const pace = {minutes: 5, unit: DistanceUnit.Kilometers};
    const distances = {
      '1 Kilometer UK spelling': {
        distanceValue: 1,
        distanceUnit: DistanceUnit.Kilometers,
      },
      '1 Kilometer US spelling': {
        distanceValue: 2,
        distanceUnit: DistanceUnit.Kilometers,
      },

      '3.1 mile aka a 5K': {
        distanceValue: 3.1,
        distanceUnit: DistanceUnit.Miles,
      },
    };

    const result = getTimesForPace({pace, distances});

    expect(result['1 Kilometer UK spelling']).toStrictEqual({
      hours: 0,
      minutes: 5,
      seconds: 0,
      milliseconds: 0,
    });
    expect(result['1 Kilometer US spelling']).toStrictEqual({
      hours: 0,
      minutes: 10,
      seconds: 0,
      milliseconds: 0,
    });
    expect(result['3.1 mile aka a 5K']).toMatchObject({
      hours: expect.any(Number),
      minutes: expect.any(Number),
      seconds: expect.any(Number),
      milliseconds: expect.any(Number),
    });
  });

  it('throws if pace is invalid', () => {
    expect(() =>
      getTimesForPace({pace: {unit: DistanceUnit.Kilometers}}),
    ).toThrow();
  });

  it('throws if a distance in standardDistances is invalid', () => {
    const pace = {minutes: 4, unit: DistanceUnit.Kilometers};

    const invalidDistances = {
      'Invalid Distance': {
        distanceValue: -5,
        distanceUnit: DistanceUnit.Kilometers,
      },
    };

    expect(() =>
      getTimesForPace({pace, distances: invalidDistances}),
    ).toThrow();
  });
});

describe('calculatePace', () => {
  it('calculates correct pace and speed for 20 min 5K', () => {
    const result = calculatePace({
      time: {minutes: 20},
      distance: {distanceValue: 5, distanceUnit: DistanceUnit.Kilometers},
    });

    expect(result.perKilometer).toStrictEqual({
      hours: 0,
      minutes: 4,
      seconds: 0,
      milliseconds: 0,
    });
    expect(result.perMile).toMatchObject({
      hours: 0,
      minutes: expect.any(Number),
      seconds: expect.any(Number),
      milliseconds: expect.any(Number),
    });
    expect(result.speedKph).toBeCloseTo(15, 1);
    expect(result.speedMph).toBeCloseTo(9.32, 2);
  });

  it('calculates correct pace and speed for sub 3 hour marathon', () => {
    const result = calculatePace({
      time: {hours: 2, minutes: 59, seconds: 59},
      distance: {distanceValue: 26.2, distanceUnit: DistanceUnit.Miles},
    });

    expect(result.perMile).toMatchObject({
      hours: 0,
      minutes: 6,
      seconds: 52,
      milliseconds: expect.any(Number),
    });
    expect(result.perKilometer).toMatchObject({
      hours: 0,
      minutes: expect.any(Number),
      seconds: expect.any(Number),
      milliseconds: expect.any(Number),
    });
    expect(result.speedMph).toBeCloseTo(8.73, 2);
    expect(result.speedKph).toBeCloseTo(14.06, 2);
  });

  it('throws if time is invalid', () => {
    expect(() =>
      calculatePace({
        time: {minutes: -1},
        distance: {distanceValue: 5, distanceUnit: DistanceUnit.Kilometers},
      }),
    ).toThrow();
  });

  it('throws if distance is invalid', () => {
    expect(() =>
      calculatePace({
        time: {minutes: 20},
        distance: {distanceValue: 0, distanceUnit: DistanceUnit.Kilometers},
      }),
    ).toThrow();
  });

  it('calculates correct pace for 10K in 40:00', () => {
    const result = calculatePace({
      time: {minutes: 40},
      distance: {distanceValue: 10, distanceUnit: DistanceUnit.Kilometers},
    });

    expect(result.perKilometer).toStrictEqual({
      hours: 0,
      minutes: 4,
      seconds: 0,
      milliseconds: 0,
    });
    expect(result.speedKph).toBeCloseTo(15, 1);
  });

  it('calculates correct pace for 1 mile in 6:52', () => {
    const result = calculatePace({
      time: {minutes: 6, seconds: 52},
      distance: {distanceValue: 1, distanceUnit: DistanceUnit.Miles},
    });

    expect(result.perMile).toStrictEqual({
      hours: 0,
      minutes: 6,
      seconds: 52,
      milliseconds: 0,
    });
    expect(result.speedMph).toBeCloseTo(8.74, 2);
  });
});

describe('calculateSplits', () => {
  it('calculates correct splits for 5K in 20:00 with 1km splits', () => {
    const splits = calculateSplits({
      time: {minutes: 20},
      distance: {distanceValue: 5, distanceUnit: DistanceUnit.Kilometers},
      splitInterval: 1,
    });

    expect(splits).toHaveLength(5);
    expect(splits[0]).toMatchObject({
      splitNumber: 1,
      distance: 1,
      time: {hours: 0, minutes: 4, seconds: 0, milliseconds: 0},
    });
    expect(splits[4]).toMatchObject({
      splitNumber: 5,
      distance: 5,
      time: {hours: 0, minutes: 20, seconds: 0, milliseconds: 0},
    });
  });

  it('calculates correct splits for 10 miles in 1:10:00 with 2 mile splits', () => {
    const splits = calculateSplits({
      time: {hours: 1, minutes: 10},
      distance: {distanceValue: 10, distanceUnit: DistanceUnit.Miles},
      splitInterval: 2,
    });

    expect(splits).toHaveLength(5);
    expect(splits[0].distance).toBe(2);
    expect(splits[4].distance).toBe(10);
    expect(splits[4].time).toMatchObject({
      hours: 1,
      minutes: 10,
      seconds: 0,
      milliseconds: 0,
    });
  });

  it('calculates correct splits for 1500m in 5:00 with 500m splits', () => {
    const splits = calculateSplits({
      time: {minutes: 5},
      distance: {distanceValue: 1500, distanceUnit: DistanceUnit.Meters},
      splitInterval: 500,
    });

    expect(splits).toHaveLength(3);
    expect(splits[0]).toMatchObject({
      splitNumber: 1,
      distance: 500,
      time: {hours: 0, minutes: 1, seconds: 40, milliseconds: 0},
    });
    expect(splits[2]).toMatchObject({
      splitNumber: 3,
      distance: 1500,
      time: {hours: 0, minutes: 5, seconds: 0, milliseconds: 0},
    });
  });

  it('throws if time is invalid for splits', () => {
    expect(() =>
      calculateSplits({
        time: {minutes: -1},
        distance: {distanceValue: 5, distanceUnit: DistanceUnit.Kilometers},
      }),
    ).toThrow();
  });

  it('throws if distance is invalid for splits', () => {
    expect(() =>
      calculateSplits({
        time: {minutes: 20},
        distance: {distanceValue: 0, distanceUnit: DistanceUnit.Kilometers},
      }),
    ).toThrow();
  });

  it('returns only one split if splitInterval is greater than distance', () => {
    const splits = calculateSplits({
      time: {minutes: 10},
      distance: {distanceValue: 2, distanceUnit: DistanceUnit.Kilometers},
      splitInterval: 5,
    });
    expect(splits).toHaveLength(1);
    expect(splits[0].distance).toBe(2);
  });

  it('returns correct splits for sub 3 hour marathon', () => {
    const splits = calculateSplits({
      time: {hours: 2, minutes: 59, seconds: 59},
      distance: {distanceValue: 26.2, distanceUnit: DistanceUnit.Miles},
    });

    expect(splits).toHaveLength(27);
    expect(splits[2]).toMatchObject({
      splitNumber: 3,
      distance: 3,
      time: {hours: 0, minutes: 20, seconds: 36, milliseconds: 527},
    });
  });
});

describe('getDistanceInAllUnits', () => {
  it('converts a kilometer distance into all units', () => {
    const result = getDistanceInAllUnits({
      distanceValue: 5,
      distanceUnit: DistanceUnit.Kilometers,
    });

    expect(result.inKilometers).toStrictEqual({
      distanceValue: 5,
      distanceUnit: DistanceUnit.Kilometers,
    });
    expect(result.inMeters).toStrictEqual({
      distanceValue: 5000,
      distanceUnit: DistanceUnit.Meters,
    });
    expect(result.inMiles).toStrictEqual({
      distanceValue: 3.11,
      distanceUnit: DistanceUnit.Miles,
    });
  });

  it('converts a mile distance into all units', () => {
    const result = getDistanceInAllUnits({
      distanceValue: 1,
      distanceUnit: DistanceUnit.Miles,
    });

    expect(result.inKilometers).toStrictEqual({
      distanceValue: 1.61,
      distanceUnit: DistanceUnit.Kilometers,
    });
    expect(result.inMeters).toStrictEqual({
      distanceValue: 1609.35,
      distanceUnit: DistanceUnit.Meters,
    });
    expect(result.inMiles).toStrictEqual({
      distanceValue: 1,
      distanceUnit: DistanceUnit.Miles,
    });
  });

  it('converts a meter distance into all units', () => {
    const result = getDistanceInAllUnits({
      distanceValue: 3000,
      distanceUnit: DistanceUnit.Meters,
    });

    expect(result.inKilometers).toStrictEqual({
      distanceValue: 3,
      distanceUnit: DistanceUnit.Kilometers,
    });
    expect(result.inMeters).toStrictEqual({
      distanceValue: 3000,
      distanceUnit: DistanceUnit.Meters,
    });
    expect(result.inMiles).toStrictEqual({
      distanceValue: 1.86,
      distanceUnit: DistanceUnit.Miles,
    });
  });
});
