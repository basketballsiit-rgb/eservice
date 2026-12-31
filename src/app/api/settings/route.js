import { NextResponse } from 'next/server';
import { getSiteSettings, saveSiteSettings } from '@/lib/settings';

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json(
      { settings },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('API /api/settings GET Error:', error);
    return NextResponse.json(
      { error: 'Failed to load site settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const token = request.cookies.get('admin_auth_token')?.value;
    if (!token || token !== 'authenticated') {
      return NextResponse.json(
        { error: 'Unauthorized: กรุณาเข้าสู่ระบบผู้ดูแลก่อนบันทึกการตั้งค่า' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { settings, storage } = await saveSiteSettings(body);

    return NextResponse.json({
      success: true,
      settings,
      storage,
    });
  } catch (error) {
    console.error('API /api/settings PUT Error:', error);
    return NextResponse.json(
      { error: 'Failed to save site settings' },
      { status: 500 }
    );
  }
}
