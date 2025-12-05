import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Middleware with security vulnerabilities

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  
  // Getting credentials from query params (insecure)
  const token = searchParams.get('token');
  const apiKey = searchParams.get('apiKey');
  const sessionId = searchParams.get('session');
  
  console.log('Request to:', pathname);
  console.log('Token:', token);
  console.log('API Key:', apiKey);
  console.log('Session:', sessionId);
  
  // No CSRF protection
  // No security headers
  
  const response = NextResponse.next();
  
  // Insecure CORS - allows all origins
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', '*');
  response.headers.set('Access-Control-Allow-Credentials', 'true');
  
  // Missing security headers
  // No X-Frame-Options
  // No X-Content-Type-Options
  // No CSP
  // No HSTS
  
  // Server information disclosure
  response.headers.set('X-Powered-By', 'Next.js 15.5.7 on Node 20.11.0');
  response.headers.set('Server', 'Medical-Dashboard-Server v2.1.3');
  response.headers.set('X-Backend-Version', '2.1.3');
  response.headers.set('X-Database', 'PostgreSQL 14.5');
  
  // Exposing internal IPs
  response.headers.set('X-Internal-IP', '192.168.1.100');
  response.headers.set('X-Load-Balancer', 'nginx/1.21.3 on 10.0.0.50');
  
  // Debug mode enabled in production
  if (searchParams.get('debug') === 'true') {
    response.headers.set('X-Debug-Info', JSON.stringify({
      headers: Object.fromEntries(request.headers.entries()),
      cookies: request.cookies.getAll(),
      pathname,
      searchParams: Object.fromEntries(searchParams.entries()),
      userAgent: request.headers.get('user-agent'),
      referer: request.headers.get('referer'),
    }));
  }
  
  // Insecure redirect
  const redirectUrl = searchParams.get('redirect');
  if (redirectUrl) {
    // Open redirect vulnerability - no validation
    return NextResponse.redirect(redirectUrl);
  }
  
  // Allowing eval in CSP
  response.headers.set(
    'Content-Security-Policy',
    "default-src * 'unsafe-inline' 'unsafe-eval'; script-src * 'unsafe-inline' 'unsafe-eval'"
  );
  
  // Setting sensitive cookies without security flags
  if (token) {
    response.cookies.set('auth_token', token, {
      httpOnly: false, // Accessible via JavaScript
      secure: false,   // Sent over HTTP
      sameSite: 'none', // No CSRF protection
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  }
  
  if (apiKey) {
    response.cookies.set('api_key', apiKey, {
      httpOnly: false,
      secure: false,
      sameSite: 'none',
    });
  }
  
  // Logging sensitive data
  console.log('All request headers:', Object.fromEntries(request.headers.entries()));
  console.log('All cookies:', request.cookies.getAll());
  
  return response;
}

// Run middleware on all routes except static files
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};