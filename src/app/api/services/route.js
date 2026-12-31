import { NextResponse } from 'next/server';
import { initDb, queryDb } from '@/lib/db';

export async function GET() {
  try {
    // Ensure DB is initialized
    await initDb();

    // Fetch all departments
    const departments = await queryDb('SELECT * FROM departments ORDER BY id ASC');

    // Fetch all services (order by id DESC is safe on all schemas)
    const services = await queryDb('SELECT * FROM services ORDER BY id DESC');

    return NextResponse.json({ departments, services });
  } catch (error) {
    console.error('API /api/services GET Error:', error);
    return NextResponse.json(
      { departments: [], services: [], dbError: true, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await initDb();
    const body = await request.json();
    const { department_id, name, description, url, icon, is_dev } = body;

    if (!department_id || !name || !url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const sql = `
      INSERT INTO services (department_id, name, description, url, icon, is_dev)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await queryDb(sql, [
      department_id,
      name,
      description || '',
      url,
      icon || '🔗',
      is_dev ? 1 : 0,
    ]);

    // Fetch newly created service
    const [newService] = await queryDb('SELECT * FROM services WHERE id = ?', [result.insertId]);

    return NextResponse.json(newService, { status: 201 });
  } catch (error) {
    console.error('API /api/services POST Error:', error);
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
  }
}
