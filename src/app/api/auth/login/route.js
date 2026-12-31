import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // Hardcoded credentials for now
    if (username === 'admin' && password === 'password123') {
      // Create response
      const response = NextResponse.json({ success: true, message: 'Login successful' });
      
      // Set HttpOnly cookie
      response.cookies.set({
        name: 'admin_auth_token',
        value: 'authenticated',
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24, // 1 day
        sameSite: 'lax',
      });
      
      return response;
    } else {
      return NextResponse.json(
        { success: false, message: 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
