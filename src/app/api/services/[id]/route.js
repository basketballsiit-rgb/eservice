import { NextResponse } from 'next/server';
import { queryDb } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Support quick view increment action
    if (body.action === 'increment_view') {
      await queryDb('UPDATE services SET views = views + 1 WHERE id = ?', [id]);
      const [updated] = await queryDb('SELECT views FROM services WHERE id = ?', [id]);
      return NextResponse.json({ views: updated.views });
    }

    // Standard complete update
    const { department_id, name, description, url, icon, is_dev } = body;
    if (!department_id || !name || !url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const sql = `
      UPDATE services
      SET department_id = ?, name = ?, description = ?, url = ?, icon = ?, is_dev = ?
      WHERE id = ?
    `;
    await queryDb(sql, [
      department_id,
      name,
      description || '',
      url,
      icon || '🔗',
      is_dev ? 1 : 0,
      id,
    ]);

    const [updatedService] = await queryDb('SELECT * FROM services WHERE id = ?', [id]);
    if (!updatedService) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json(updatedService);
  } catch (error) {
    console.error('API /api/services/[id] PUT Error:', error);
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await queryDb('DELETE FROM services WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API /api/services/[id] DELETE Error:', error);
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
  }
}
