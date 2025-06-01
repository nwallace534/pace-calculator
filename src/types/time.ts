import {Distance} from './distance';
import {PaceInput} from './pace';

export interface Time {
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
}

export type PartialTime = Partial<Time>;

export interface TimeInputs {
  pace: PaceInput;
  distance: Distance;
}
