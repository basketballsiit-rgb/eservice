import { NextResponse } from 'next/server';
import { initDb, queryDb } from '@/lib/db';
import { getSiteSettings, saveSiteSettings } from '@/lib/settings';

const DEFAULT_CLOSED_MESSAGE = 'ระบบปิดให้บริการชั่วคราว ขออภัยในความไม่สะดวก';

async function getPortalStatus() {
  try {
    await initDb();
    const rows = await queryDb(
      "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('portal_closed', 'portal_closed_message')"
    );
    const map = {};
    for (const row of rows) {
      map[row.setting_key] = row.setting_value;
    }
    return {
      portalClosed: map.portal_closed === '1',
      message: map.portal_closed_message || DEFAULT_CLOSED_MESSAGE,
    };
  } catch {
    return {
      portalClosed: false,
      message: DEFAULT_CLOSED_MESSAGE,
    };
  }
}

export async function GET() {
  try {
    const [settings, portalStatus] = await Promise.all([
      getSiteSettings(),
      getPortalStatus(),
    ]);

    return NextResponse.json(
      {
        portalClosed: portalStatus.portalClosed,
        message: portalStatus.message,
        settings,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('API /api/settings GET Error:', error);
    return NextResponse.json(
      { portalClosed: false, message: '', dbError: true },
      { status: 500 }
    );
  }
}

// POST: Toggle global portal open/close status (preserved from production)
export async function POST(request) {
  try {
    const token = request.cookies.get('admin_auth_token')?.value;
    if (token !== 'authenticated') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await initDb();
    const body = await request.json();
    const portalClosed = Boolean(body.portalClosed);
    const message =
      typeof body.message === 'string' && body.message.trim()
        ? body.message.trim()
        : DEFAULT_CLOSED_MESSAGE;

    await queryDb(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES ('portal_closed', ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [portalClosed ? '1' : '0']
    );

    await queryDb(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES ('portal_closed_message', ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [message]
    );

    return NextResponse.json({
      success: true,
      portalClosed,
      message,
    });
  } catch (error) {
    console.error('API /api/settings POST Error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}

// PUT: Update site theme & festive settings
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
