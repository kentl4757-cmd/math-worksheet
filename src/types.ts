
export const OperationType = {
  ADDITION: '+',
  SUBTRACTION: '-',
  MULTIPLICATION: '×',
  DIVISION: '÷'
} as const;

export type OperationType = typeof OperationType[keyof typeof OperationType];

export interface Question {
  id: string;
  num1: number;
  num2: number;
  operation: OperationType;
  answer: number;
  remainder?: number;
}

export interface NumberRange {
  min: number;
  max: number;
}

export interface WorksheetConfig {
  count: number;
  range1: NumberRange; // Range for the first number (Augend, Minuend, Multiplicand, Dividend)
  range2: NumberRange; // Range for the second number (Addend, Subtrahend, Multiplier, Divisor)
  operations: OperationType[];
  layout: 'horizontal' | 'vertical';
  showGrid: boolean;
  title: string;
  allowRemainders: boolean; // For division
  allowNegative: boolean; // For subtraction
}

export interface AiBonusContent {
  wordProblem: string;
  jokeOrFact: string;
}