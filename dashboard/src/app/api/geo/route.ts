import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';

const GEO_DATA_PATH = process.env.GEO_DATA_PATH || '/opt/monitoring/geo-data.json';

export async function GET() {
  try {
    if (existsSync(GEO_DATA_PATH)) {
      const raw = await readFile(GEO_DATA_PATH, 'utf-8');
      const data = JSON.parse(raw);
      return NextResponse.json(data);
    }
  } catch (e) {
    console.error('Failed to read geo data:', e);
  }

  // Fallback example data if geo-resolve hasn't run yet
  return NextResponse.json([
    { lat: 1.32, lng: 103.7, city: "Singapore", country: "Singapore", count: 520, service: "app-one" },
    { lat: 59.33, lng: 18.07, city: "Stockholm", country: "Sweden", count: 340, service: "app-one" },
    { lat: 37.34, lng: -121.9, city: "San Jose", country: "United States", count: 280, service: "app-three" },
    { lat: 19.08, lng: 72.88, city: "Mumbai", country: "India", count: 190, service: "app-two" },
    { lat: 51.51, lng: -0.13, city: "London", country: "United Kingdom", count: 150, service: "app-three" },
  ]);
}
