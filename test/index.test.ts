import * as paceCalculator from '../src/index';

// Smoke test for the package entry point — verifies the public API surface a
// consumer imports is intact, and catches a broken barrel before publish.
describe('package entry point', () => {
  it('re-exports the full public API as functions', () => {
    expect(typeof paceCalculator.calculatePace).toBe('function');
    expect(typeof paceCalculator.calculateTime).toBe('function');
    expect(typeof paceCalculator.calculateDistance).toBe('function');
    expect(typeof paceCalculator.calculateSplits).toBe('function');
    expect(typeof paceCalculator.getTimesForPace).toBe('function');
    expect(typeof paceCalculator.getDistanceInAllUnits).toBe('function');
  });

  it('re-exports the DistanceUnit enum', () => {
    expect(paceCalculator.DistanceUnit.Kilometres).toBeDefined();
    expect(paceCalculator.DistanceUnit.Miles).toBeDefined();
    expect(paceCalculator.DistanceUnit.Metres).toBeDefined();
  });
});
