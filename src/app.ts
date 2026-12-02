import express from 'express';
import type { RequestHandler } from 'express';

export const app = express();

app.use(express.json());

app.get('/health', function (_, res) {
  res.sendStatus(200);
});

function parseOperand(value: unknown): number | undefined {
  if (typeof value !== 'string' || value.trim() === '') {
    return undefined;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function calculate(
  operation: (a: number, b: number) => number,
  rejectZeroDivisor = false,
): RequestHandler {
  return (req, res) => {
    const a = parseOperand(req.query.a);
    const b = parseOperand(req.query.b);

    if (a === undefined || b === undefined) {
      res.status(400).json({ error: 'Invalid operands' });
      return;
    }

    if (rejectZeroDivisor && b === 0) {
      res.status(400).json({ error: 'Division by zero' });
      return;
    }

    res.json({ result: operation(a, b) });
  };
}

app.get('/api/v1/add', calculate((a, b) => a + b));
app.get('/api/v1/subtract', calculate((a, b) => a - b));
app.get('/api/v1/multiply', calculate((a, b) => a * b));
app.get('/api/v1/divide', calculate((a, b) => a / b, true));