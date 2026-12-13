import crypto from 'crypto';
import { config } from './config.js';

export function verifySignature(payload: string, signature: string): boolean {
  if (!config.github.webhookSecret) return true; // skip in dev if not set
  const expected = `sha256=${crypto
    .createHmac('sha256', config.github.webhookSecret)
    .update(payload)
    .digest('hex')}`;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
