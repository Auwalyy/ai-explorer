import { ApiFailure, message } from './api';
/** Puts server-side field errors next to their inputs and returns a summary for the rest. */
export function applyErrors(e: unknown, setError: (name: never, err: { message: string }) => void): string {
  if (e instanceof ApiFailure) for (const [k, v] of Object.entries(e.fields)) setError(k as never, { message: v });
  return message(e);
}
