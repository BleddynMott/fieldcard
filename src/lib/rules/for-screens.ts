// The numbers in config/screens.json, typed. Stand-ins for the rules session's R-19 to R-23 (G-05
// ruling 6): made up by the agent, marked in tasks/G-06-home.md, and no signed rule's number.
import raw from '../../../config/screens.json';
import type { InkParams } from './for-ink';

export interface ScreenParams {
  jump: { runMsMonday: number; runMsStepPerDay: number; runMsFloor: number; runMsJitter: number; ease: number; overrun: number; decimals: number; span: number };
  read: { forms: ReadForm[]; selectRight: number };
  sim: { selectRight: number; adjustSd: number; pairNear: number; pairNearFool: number; dareMean: number; dareSd: number };
  ink: InkParams;
  dares: { doubleOn: string[]; minChances: number; right: Record<string, 'exact' | 'twin' | 'perfect' | 'half'>; halfAt: number; stake?: Record<string, string> };
}

export type ReadForm = 'draw' | 'select' | 'adjust';

export const screens = (): ScreenParams => raw as unknown as ScreenParams;
