import { OperationType } from '../types';
import type { Question, WorksheetConfig } from '../types';

const getRandomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const generateQuestions = (config: WorksheetConfig): Question[] => {
  const questions: Question[] = [];
  
  for (let i = 0; i < config.count; i++) {
    const opIndex = getRandomInt(0, config.operations.length - 1);
    const op = config.operations[opIndex];
    
    let num1 = 0;
    let num2 = 0;
    let answer = 0;
    let remainder = 0;

    const getNum = (min: number, max: number) => getRandomInt(Math.min(min, max), Math.max(min, max));

    switch (op) {
      case OperationType.ADDITION:
        num1 = getNum(config.range1.min, config.range1.max);
        num2 = getNum(config.range2.min, config.range2.max);
        answer = num1 + num2;
        break;

      case OperationType.SUBTRACTION:
        num1 = getNum(config.range1.min, config.range1.max);
        num2 = getNum(config.range2.min, config.range2.max);
        
        if (!config.allowNegative && num2 > num1) {
          const temp = num1;
          num1 = num2;
          num2 = temp;
        }
        answer = num1 - num2;
        break;

      case OperationType.MULTIPLICATION:
        num1 = getNum(config.range1.min, config.range1.max);
        num2 = getNum(config.range2.min, config.range2.max);
        answer = num1 * num2;
        break;

      case OperationType.DIVISION:
        const safeMin2 = Math.max(1, config.range2.min);
        const safeMax2 = Math.max(safeMin2, config.range2.max);
        
        num2 = getNum(safeMin2, safeMax2);

        if (config.allowRemainders) {
           num1 = getNum(config.range1.min, config.range1.max);
           if (num2 === 0) num2 = 1;
           answer = Math.floor(num1 / num2);
           remainder = num1 % num2;
        } else {
           const minMultiplier = Math.ceil(config.range1.min / num2);
           const maxMultiplier = Math.floor(config.range1.max / num2);

           if (maxMultiplier < minMultiplier) {
             const forcedMultiplier = getNum(1, 10);
             answer = forcedMultiplier;
             num1 = num2 * answer;
           } else {
             answer = getNum(minMultiplier, maxMultiplier);
             num1 = num2 * answer;
           }
           remainder = 0;
        }
        break;
    }

    questions.push({
      id: Math.random().toString(36).substr(2, 9),
      num1,
      num2,
      operation: op,
      answer,
      remainder: remainder > 0 ? remainder : undefined
    });
  }

  return questions;
};