export type Token =
  | { type: 'word'; value: string; start: number; end: number }
  | { type: 'operator'; value: string; start: number; end: number }
  | { type: 'left'; value: '('; start: number; end: number }
  | { type: 'right'; value: ')'; start: number; end: number }
  | { type: 'colon'; value: ':'; start: number; end: number };

export interface ParseError {
  message: string;
  start: number;
  end: number;
}
