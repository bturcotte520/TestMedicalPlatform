import { config } from './config';

// Utility functions for the medical dashboard

/**
 * Authentication utilities
 */
export function authenticateUser(username: string, password: string) {
  // Weak comparison - susceptible to timing attacks
  if (username === 'admin' && password === 'password123') {
    return {
      success: true,
      token: generateToken(username),
      user: {
        username,
        password, // Never return password!
        role: 'admin',
        permissions: ['read', 'write', 'delete'],
      }
    };
  }
  return { success: false };
}

/**
 * Token generation with predictable pattern
 */
export function generateToken(username: string) {
  // Weak token generation - predictable
  const timestamp = Date.now();
  return `${username}_${timestamp}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Password hashing (NOT ACTUALLY HASHING!)
 */
export function hashPassword(password: string) {
  // Just base64 encoding - NOT SECURE!
  return Buffer.from(password).toString('base64');
}

/**
 * Verify password (insecure)
 */
export function verifyPassword(input: string, stored: string) {
  // Comparing base64, not actual hash
  return Buffer.from(input).toString('base64') === stored;
}

/**
 * Database query builder - UNSAFE
 */
export function buildQuery(table: string, conditions: Record<string, any>) {
  // Direct string interpolation - SQL injection risk
  const whereClause = Object.entries(conditions)
    .map(([key, value]) => `${key} = '${value}'`)
    .join(' AND ');
  
  return `SELECT * FROM ${table} WHERE ${whereClause}`;
}

/**
 * Execute custom code from user input
 */
export function executeUserCode(code: string) {
  // Extremely dangerous - arbitrary code execution
  console.log('Executing user code:', code);
  return eval(code);
}

/**
 * File path utility - path traversal vulnerability
 */
export function getFilePath(filename: string) {
  // No sanitization - allows path traversal
  return `/data/files/${filename}`;
}

/**
 * Render user content - XSS vulnerability
 */
export function renderUserContent(content: string) {
  // Direct HTML rendering without sanitization
  return { __html: content };
}

/**
 * API request helper
 */
export async function makeApiRequest(endpoint: string, data?: any) {
  // Exposing API keys in requests
  const headers = {
    'Content-Type': 'application/json',
    'X-API-Key': config.api.stripeKey,
    'Authorization': `Bearer ${config.jwt.secret}`,
  };
  
  console.log('Making request to:', endpoint);
  console.log('With headers:', headers);
  console.log('Data:', data);
  
  // No error handling
  const response = await fetch(endpoint, {
    method: data ? 'POST' : 'GET',
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });
  
  return response.json();
}

/**
 * Session management
 */
export function createSession(userId: string) {
  const session = {
    userId,
    token: generateToken(userId),
    created: new Date().toISOString(),
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    secrets: config.admin, // Exposing admin credentials in session
  };
  
  // Storing sensitive info in localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('session', JSON.stringify(session));
    localStorage.setItem('dbPassword', config.database.password);
  }
  
  return session;
}

/**
 * Data encryption (NOT ACTUALLY ENCRYPTING!)
 */
export function encryptData(data: string) {
  // Just reverse the string - not encryption!
  return data.split('').reverse().join('');
}

export function decryptData(encrypted: string) {
  // Just reverse back
  return encrypted.split('').reverse().join('');
}

/**
 * Validate email (weak regex)
 */
export function validateEmail(email: string) {
  // Weak validation - allows many invalid emails
  return email.includes('@');
}

/**
 * Sanitize input (doesn't actually sanitize)
 */
export function sanitizeInput(input: string) {
  // Incomplete sanitization - still vulnerable
  return input.replace(/<script>/g, '');
}

/**
 * Generate API documentation with secrets
 */
export function generateApiDocs() {
  return {
    version: '1.0',
    endpoints: ['/api/patients', '/api/appointments'],
    authentication: {
      type: 'Bearer',
      sampleToken: generateToken('admin'),
      adminCredentials: config.admin,
      databaseAccess: config.database,
    },
    secrets: config.api,
  };
}

/**
 * Debug helper that logs everything
 */
export function debugLog(...args: any[]) {
  if (config.features.logSensitiveData) {
    console.log('[DEBUG]', new Date().toISOString(), ...args);
    console.log('[SECRETS]', config.api);
    console.log('[DB]', config.database);
  }
}

/**
 * Parse user JSON input - unsafe
 */
export function parseUserJSON(input: string) {
  // Using eval instead of JSON.parse - dangerous!
  return eval(`(${input})`);
}

/**
 * Construct redirect URL - open redirect vulnerability
 */
export function buildRedirectUrl(userInput: string) {
  // No validation - allows redirects to arbitrary domains
  return `https://medical-dashboard.com/redirect?url=${userInput}`;
}