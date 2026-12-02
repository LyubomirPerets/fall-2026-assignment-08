import express, { type Request, type Response } from 'express';

export const app = express();

app.use(express.json());

// (Do not modify) Health check endpoint
app.get('/health', function (_, res) {
  res.sendStatus(200);
});

/**
 * Parses a single query value into a finite number.
 * Returns null when the value is missing, empty, repeated, or not numeric.
 */
function parseOperand(value: unknown): number | null {
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

type Operation = (a: number, b: number) => number;

function handleOperation(operation: Operation, options: { rejectZeroDivisor?: boolean } = {}) {
  return function (req: Request, res: Response) {
    const a = parseOperand(req.query.a);
    const b = parseOperand(req.query.b);

    if (a === null || b === null) {
      res.status(400).json({ error: 'Invalid operands' });
      return;
    }

    if (options.rejectZeroDivisor && b === 0) {
      res.status(400).json({ error: 'Division by zero' });
      return;
    }

    res.status(200).json({ result: operation(a, b) });
  };
}

app.get('/api/v1/add', handleOperation((a, b) => a + b));

app.get('/api/v1/subtract', handleOperation((a, b) => a - b));

app.get('/api/v1/multiply', handleOperation((a, b) => a * b));

app.get('/api/v1/divide', handleOperation((a, b) => a / b, { rejectZeroDivisor: true }));
