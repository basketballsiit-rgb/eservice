import { NextResponse } from 'next/server';
import { queryDb, initDb } from '@/lib/db';

export async function GET() {
  try {
    await initDb();

    const [activeRows] = await queryDb('SELECT COUNT(*) as count FROM services WHERE is_dev = 0');
    const [deptRows] = await queryDb('SELECT COUNT(*) as count FROM departments');
    const [viewRows] = await queryDb('SELECT SUM(views) as total FROM services');
    const [devRows] = await queryDb('SELECT COUNT(*) as count FROM services WHERE is_dev = 1');

    return NextResponse.json({
      activeServices: activeRows?.count || 0,
      departments: deptRows?.count || 0,
      totalViews: viewRows?.total || 0,
      devServices: devRows?.count || 0,
    });
  } catch (error) {
    console.error('API /api/stats GET Error:', error);
    return NextResponse.json({
      activeServices: 0,
      departments: 0,
      totalViews: 0,
      devServices: 0,
      dbError: true,
    });
  }
}
