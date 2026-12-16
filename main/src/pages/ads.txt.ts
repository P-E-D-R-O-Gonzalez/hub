import { advertising } from '../lib/advertising';

export function GET() {
  return new Response(advertising.adsTxt, { headers: { 'Content-Type': 'text/plain' } });
}
