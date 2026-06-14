import { NextResponse } from 'next/server';

// TODO: Replace with real system metrics from Prometheus node_exporter queries.

export async function GET() {
  const data = {
    cpu: { usage: 34, cores: 2 },
    memory: { usage: 67, total: 8589934592, used: 5578424320 },
    disk: { usage: 45, total: 268435456000, used: 120795955200 },
    network: { inBytes: 47185920, outBytes: 12582912 },
    uptime: 7776000,
    hostname: 'your-server',
    os: 'Debian 13',
  };

  return NextResponse.json(data);
}
