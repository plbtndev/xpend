import { http } from './http';

export type Health = {
  status: 'ok';
  database: 'up';
  uptime: number;
  timestamp: string;
};

export function getHealth(signal?: AbortSignal) {
  return http<Health>('/health', { signal });
}
