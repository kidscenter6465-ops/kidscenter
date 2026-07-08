import { ExamConfig, MathQuestion } from '../types';

// Helper to get random number in range
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generate a random number with a specific number of digits
function generateNumberByDigits(digits: number, minVal: number, maxVal: number): number {
  if (digits <= 1) {
    return getRandomInt(Math.max(0, minVal), Math.min(9, maxVal));
  }
  const min = Math.max(Math.pow(10, digits - 1), minVal);
  const max = Math.min(Math.pow(10, digits) - 1, maxVal);
  return getRandomInt(min, max);
}

// Ensure no-carry addition digit-by-digit
function generateNoCarryAddend(runningSum: number, digits: number): number {
  const sumDigits = String(runningSum).split('').reverse().map(Number);
  const addendDigits: number[] = [];

  for (let i = 0; i < digits; i++) {
    const sumDigit = sumDigits[i] || 0;
    const maxDigit = 9 - sumDigit;
    let d = getRandomInt(0, maxDigit);
    if (i === digits - 1 && digits > 1 && d === 0) {
      d = getRandomInt(1, Math.max(1, maxDigit));
    }
    addendDigits.push(d);
  }

  return parseInt(addendDigits.reverse().join(''), 10);
}

// Generate term according to specific mental math formulas (simple, friend5, friend10, normal)
function generateTermForFormula(runningSum: number, digits: number, formulaType: string, isSubtraction: boolean): number {
  const sumDigits = String(runningSum).split('').reverse().map(Number);
  const resultDigits: number[] = [];

  for (let i = 0; i < digits; i++) {
    const y = sumDigits[i] || 0; // current digit value
    const allowed: number[] = [];

    if (!isSubtraction) {
      // ADDITION
      for (let x = 0; x <= 9; x++) {
        if (formulaType === 'simple') {
          if (y + x <= 9) {
            allowed.push(x);
          }
        } else if (formulaType === 'friend5') {
          // Simple (no-carry, no-combine)
          const isSimple = (y + x <= 9) && ((y % 5) + (x % 5) <= 4);
          // Friend of 5 (combine 5 bead, sum is 5..9 but no 10-carry)
          const isFriend5 = (y >= 1 && y <= 4) && (x >= 1 && x <= 4) && (y + x >= 5) && (y + x <= 9);
          if (isSimple || isFriend5) {
            allowed.push(x);
          }
        } else if (formulaType === 'friend10') {
          // Friend of 10 or Simple
          if (y + x <= 9 || (y + x >= 10)) {
            allowed.push(x);
          }
        } else { // normal
          allowed.push(x);
        }
      }
    } else {
      // SUBTRACTION
      for (let x = 0; x <= 9; x++) {
        if (formulaType === 'simple') {
          if (y - x >= 0) {
            allowed.push(x);
          }
        } else if (formulaType === 'friend5') {
          // Simple subtraction (no borrow, no 5-bead separation)
          const isSimple = (y >= x) && ((y % 5) >= (x % 5));
          // Friend of 5 subtraction (separate 5 bead, result is 1..4)
          const isFriend5 = (y >= 5 && y <= 8) && (x >= 1 && x <= 4) && (y - x >= 1) && (y - x <= 4);
          if (isSimple || isFriend5) {
            allowed.push(x);
          }
        } else if (formulaType === 'friend10') {
          // Friend of 10 or Simple
          if (y - x >= 0 || y < x) {
            allowed.push(x);
          }
        } else { // normal
          allowed.push(x);
        }
      }
    }

    // Fallback if none allowed
    if (allowed.length === 0) {
      allowed.push(isSubtraction ? 0 : 1);
    }

    let chosenDigit = allowed[Math.floor(Math.random() * allowed.length)];
    // Prevent leading zero if this is the highest digit
    if (i === digits - 1 && digits > 1 && chosenDigit === 0) {
      const nonZero = allowed.filter(d => d > 0);
      if (nonZero.length > 0) {
        chosenDigit = nonZero[Math.floor(Math.random() * nonZero.length)];
      }
    }

    resultDigits.push(chosenDigit);
  }

  return parseInt(resultDigits.reverse().join(''), 10);
}

// Ensure no-borrow subtraction digit-by-digit
function generateNoBorrowSubtrahend(minuend: number, digits: number): number {
  const minuendDigits = String(minuend).split('').reverse().map(Number);
  const subtrahendDigits: number[] = [];

  for (let i = 0; i < digits; i++) {
    const mDigit = minuendDigits[i] || 0;
    // For subtrahend, the digit must be <= minuend digit so no borrowing is needed
    let d = getRandomInt(0, mDigit);
    subtrahendDigits.push(d);
  }

  let result = parseInt(subtrahendDigits.reverse().join(''), 10);
  // Ensure subtrahend is not greater than minuend
  if (result > minuend) {
    result = minuend;
  }
  return result;
}

export function generateQuestions(config: ExamConfig): MathQuestion[] {
  const questions: MathQuestion[] = [];
  let idCounter = 1;

  // 1. ADDITION
  if (config.addition.enabled) {
    const addGroups = config.addition.groups && config.addition.groups.length > 0
      ? config.addition.groups
      : [
          {
            id: 'legacy',
            numQuestions: config.addition.numQuestions,
            digits: config.addition.digits || 2,
            termsCount: config.addition.termsCount || 3,
            formulaType: (config.addition.carryEnabled ?? true) ? 'normal' as const : 'simple' as const
          }
        ];

    for (const group of addGroups) {
      for (let q = 0; q < group.numQuestions; q++) {
        const termsCount = group.termsCount;
        const terms: number[] = [];
        const digits = group.digits;
        const formulaType = group.formulaType;
        const minVal = Math.pow(10, digits - 1);
        const maxVal = Math.pow(10, digits) - 1;

        // Start with first term
        let firstTerm = generateNumberByDigits(digits, minVal, maxVal);
        if (firstTerm === 0 && digits > 1) {
          firstTerm = generateNumberByDigits(digits, minVal, maxVal);
        }
        terms.push(firstTerm);

        // Exactly ONE subtraction term in the expression if termsCount > 1
        const subIndex = termsCount > 1 ? getRandomInt(1, termsCount - 1) : -1;
        let runningSum = firstTerm;

        for (let i = 1; i < termsCount; i++) {
          const isSub = (i === subIndex);
          if (isSub) {
            let subValue = generateTermForFormula(runningSum, digits, formulaType, true);
            if (subValue > runningSum) {
              subValue = runningSum > 1 ? getRandomInt(1, runningSum - 1) : 0;
            }
            if (subValue > 0) {
              terms.push(-subValue);
              runningSum -= subValue;
            } else {
              const addValue = generateTermForFormula(runningSum, digits, formulaType, false);
              terms.push(addValue);
              runningSum += addValue;
            }
          } else {
            const addValue = generateTermForFormula(runningSum, digits, formulaType, false);
            terms.push(addValue);
            runningSum += addValue;
          }
        }

        // Display format
        const displayParts = terms.map(t => `${t}`);

        questions.push({
          id: `add_${idCounter++}`,
          expression: terms.map(t => (t < 0 ? `${t}` : `+${t}`)).join(' ').substring(1),
          displayExpression: displayParts.join(' '),
          answer: runningSum,
          points: config.general.pointsPerQuestion,
          category: 'addition'
        });
      }
    }
  }

  // 2. SUBTRACTION (We disabled this from UI, but keep legacy support if needed)
  if (config.subtraction && config.subtraction.enabled && config.subtraction.numQuestions > 0) {
    for (let q = 0; q < config.subtraction.numQuestions; q++) {
      const digits = config.subtraction.digits;
      const borrowEnabled = config.subtraction.borrowEnabled;
      const alwaysPositive = config.subtraction.alwaysPositive;

      let term1 = generateNumberByDigits(digits, 1, Math.pow(10, digits) - 1);
      let term2 = 0;

      if (!borrowEnabled) {
        term2 = generateNoBorrowSubtrahend(term1, digits);
      } else {
        term2 = generateNumberByDigits(digits, 1, Math.pow(10, digits) - 1);
        if (alwaysPositive && term2 > term1) {
          const temp = term1;
          term1 = term2;
          term2 = temp;
        }
      }

      questions.push({
        id: `sub_${idCounter++}`,
        expression: `${term1} - ${term2}`,
        displayExpression: `${term1} - ${term2}`,
        answer: term1 - term2,
        points: config.general.pointsPerQuestion,
        category: 'subtraction'
      });
    }
  }

  // 3. MULTIPLICATION
  if (config.multiplication.enabled) {
    const multGroups = config.multiplication.groups && config.multiplication.groups.length > 0
      ? config.multiplication.groups
      : [
          {
            id: 'legacy',
            numQuestions: config.multiplication.numQuestions,
            digits1: config.multiplication.digits1 || 2,
            digits2: config.multiplication.digits2 || 1
          }
        ];

    for (const group of multGroups) {
      for (let q = 0; q < group.numQuestions; q++) {
        const digits1 = group.digits1;
        const digits2 = group.digits2;

        const term1 = generateNumberByDigits(digits1, 1, Math.pow(10, digits1) - 1);
        const term2 = generateNumberByDigits(digits2, 1, Math.pow(10, digits2) - 1);

        questions.push({
          id: `mult_${idCounter++}`,
          expression: `${term1} × ${term2}`,
          displayExpression: `${term1} × ${term2}`,
          answer: term1 * term2,
          points: config.general.pointsPerQuestion,
          category: 'multiplication'
        });
      }
    }
  }

  // 4. DIVISION
  if (config.division.enabled) {
    const divGroups = config.division.groups && config.division.groups.length > 0
      ? config.division.groups
      : [
          {
            id: 'legacy',
            numQuestions: config.division.numQuestions,
            dividendDigits: config.division.dividendDigits || 2,
            divisorDigits: config.division.divisorDigits || 1,
            exactOnly: config.division.exactOnly ?? true,
            allowRemainder: config.division.allowRemainder ?? false
          }
        ];

    for (const group of divGroups) {
      for (let q = 0; q < group.numQuestions; q++) {
        const dividendDigits = group.dividendDigits;
        const divisorDigits = group.divisorDigits;
        const exactOnly = group.exactOnly;
        const allowRemainder = group.allowRemainder;

        const minDiv = divisorDigits === 1 ? 2 : Math.pow(10, divisorDigits - 1);
        const maxDiv = Math.pow(10, divisorDigits) - 1;
        const divisor = getRandomInt(minDiv, maxDiv);

        const minQuotient = Math.max(1, Math.ceil(Math.pow(10, dividendDigits - 1) / divisor));
        const maxQuotient = Math.max(1, Math.floor((Math.pow(10, dividendDigits) - 1) / divisor));

        let quotient = 1;
        if (maxQuotient >= minQuotient) {
          quotient = getRandomInt(minQuotient, maxQuotient);
        } else {
          quotient = minQuotient;
        }

        let dividend = divisor * quotient;
        let remainder = 0;

        if (!exactOnly && allowRemainder && divisor > 1) {
          remainder = getRandomInt(0, divisor - 1);
          const maxDividend = Math.pow(10, dividendDigits) - 1;
          if (dividend + remainder <= maxDividend) {
            dividend += remainder;
          } else {
            remainder = 0;
          }
        }

        questions.push({
          id: `div_${idCounter++}`,
          expression: `${dividend} ÷ ${divisor}`,
          displayExpression: remainder > 0 ? `${dividend} ÷ ${divisor} (Find quotient)` : `${dividend} ÷ ${divisor}`,
          answer: quotient,
          remainder: remainder > 0 ? remainder : undefined,
          points: config.general.pointsPerQuestion,
          category: 'division'
        });
      }
    }
  }

  // Trim or randomize order if requested
  let finalQuestions = questions;
  if (config.general.randomOrder) {
    finalQuestions = [...questions].sort(() => Math.random() - 0.5);
  }

  // Limit total questions to the general config
  if (config.general.totalQuestions > 0 && finalQuestions.length > config.general.totalQuestions) {
    finalQuestions = finalQuestions.slice(0, config.general.totalQuestions);
  }

  return finalQuestions;
}
