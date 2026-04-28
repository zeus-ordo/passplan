import { NextResponse } from 'next/server';

import { getRuntimeEnvironmentStatus } from '@/lib/runtime/environment';

export async function GET() {
  const runtime = getRuntimeEnvironmentStatus();

  return NextResponse.json({
    status: runtime.status,
    readyForProduction: runtime.readyForProduction,
    runtime,
  });
}
