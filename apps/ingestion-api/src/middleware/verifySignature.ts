import crypto from 'node:crypto';
import { Request, Response, NextFunction } from 'express';

export function verifyWebhookSignature(req: Request, res: Response, next: NextFunction): void {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    res.status(500).json({ error: 'Server misconfiguration: WEBHOOK_SECRET not set' });
    return;
  }

  const signatureHeader = req.header('x-cms-signature');
  if (!signatureHeader) {
    res.status(401).json({ error: 'Missing x-cms-signature header' });
    return;
  }

  const rawBody = JSON.stringify(req.body);
  const expectedSignature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  const sigBuffer = Buffer.from(signatureHeader, 'utf8');
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    res.status(401).json({ error: 'Invalid Webhook Signature' });
    return;
  }

  next();
}
