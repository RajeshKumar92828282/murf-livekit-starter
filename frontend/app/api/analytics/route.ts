import { NextResponse } from 'next/server';
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';

export const revalidate = 0;

function getDbPath(): string {
  const possiblePaths = [
    path.resolve(process.cwd(), '../backend/health_memory.db'),
    path.resolve(process.cwd(), 'health_memory.db'),
    path.resolve(process.cwd(), 'backend/health_memory.db'),
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return possiblePaths[0];
}

export async function GET() {
  try {
    const dbPath = getDbPath();
    const db = new DatabaseSync(dbPath);

    db.exec(`
      CREATE TABLE IF NOT EXISTS calls (
          call_id TEXT PRIMARY KEY,
          user_id TEXT,
          channel TEXT,
          language TEXT,
          outcome TEXT,
          started_at TEXT,
          ended_at TEXT
      );
    `);

    const totalRow = db.prepare("SELECT COUNT(*) as count FROM calls").get() as { count: number } | undefined;
    const successRow = db.prepare("SELECT COUNT(*) as count FROM calls WHERE outcome = 'success'").get() as { count: number } | undefined;
    const failedRow = db.prepare("SELECT COUNT(*) as count FROM calls WHERE outcome = 'failed'").get() as { count: number } | undefined;

    const recentCalls = db.prepare(`
      SELECT call_id, user_id, channel, language, outcome, started_at, ended_at
      FROM calls
      ORDER BY started_at DESC
      LIMIT 10
    `).all();

    db.close();

    const data = {
      total_calls: Number(totalRow?.count || 0),
      successful_calls: Number(successRow?.count || 0),
      failed_calls: Number(failedRow?.count || 0),
      recent_calls: recentCalls || [],
    };

    const headers = new Headers({
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });

    return NextResponse.json(data, { headers });
  } catch (error: any) {
    console.error('Error fetching call analytics:', error);
    return NextResponse.json(
      {
        total_calls: 0,
        successful_calls: 0,
        failed_calls: 0,
        recent_calls: [],
        error: error?.message || 'Failed to fetch analytics',
      },
      { status: 500 }
    );
  }
}
