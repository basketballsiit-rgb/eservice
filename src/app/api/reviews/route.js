import { NextResponse } from 'next/server';
import { queryDb } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const serviceId = searchParams.get('service_id');

    let sql = 'SELECT * FROM reviews';
    let params = [];

    if (serviceId) {
      sql += ' WHERE service_id = ? ORDER BY created_at DESC';
      params.push(serviceId);
    } else {
      sql += ' ORDER BY created_at DESC';
    }

    const reviews = await queryDb(sql, params);
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error('API /api/reviews GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { service_id, rating, comment } = body;

    if (!service_id || typeof rating !== 'number') {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Insert review
    await queryDb('INSERT INTO reviews (service_id, rating, comment) VALUES (?, ?, ?)', [
      service_id,
      rating,
      comment || '',
    ]);

    // Update sum and count in services table
    await queryDb(
      'UPDATE services SET rating_sum = rating_sum + ?, rating_count = rating_count + 1 WHERE id = ?',
      [rating, service_id]
    );

    // Fetch updated service
    const [updatedService] = await queryDb(
      'SELECT rating_sum, rating_count FROM services WHERE id = ?',
      [service_id]
    );

    return NextResponse.json({ success: true, updatedService }, { status: 201 });
  } catch (error) {
    console.error('API /api/reviews POST Error:', error);
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing review id' }, { status: 400 });
    }

    // Find the review first to get service_id and rating
    const reviews = await queryDb('SELECT * FROM reviews WHERE id = ?', [id]);
    if (!reviews || reviews.length === 0) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }
    const review = reviews[0];

    // Delete review
    await queryDb('DELETE FROM reviews WHERE id = ?', [id]);

    // Update services table
    await queryDb(
      'UPDATE services SET rating_sum = GREATEST(0, rating_sum - ?), rating_count = GREATEST(0, rating_count - 1) WHERE id = ?',
      [review.rating, review.service_id]
    );

    return NextResponse.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    console.error('API /api/reviews DELETE Error:', error);
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
}
