import { NextResponse } from 'next/server';

export default function proxy(request) {
  const path = request.nextUrl.pathname;
  
  // Protect the main /backend page (but allow /backend/login)
  if (path === '/backend' || path === '/backend/') {
    const token = request.cookies.get('admin_auth_token')?.value;
    
    // If no token or invalid token, redirect to login page
    if (!token || token !== 'authenticated') {
      return NextResponse.redirect(new URL('/backend/login', request.url));
    }
  }

  // Fallback for /admin (if accessed directly)
  if (path === '/admin' || path === '/admin/') {
    const token = request.cookies.get('admin_auth_token')?.value;
    if (!token || token !== 'authenticated') {
      return NextResponse.redirect(new URL('/backend/login', request.url));
    } else {
      return NextResponse.redirect(new URL('/backend', request.url));
    }
  }

  // Allow the request to proceed
  return NextResponse.next();
}

// Matching Paths
export const config = {
  matcher: ['/backend/:path*', '/admin/:path*'],
};
