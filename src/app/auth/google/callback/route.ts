import type { NextRequest } from 'next/server';
import { GET as handleCallback } from '../../callback/route';
// Exact redirect URI for Google; no wildcard or dynamic URL allowlist required.
export async function GET(request:NextRequest){return handleCallback(request);}
