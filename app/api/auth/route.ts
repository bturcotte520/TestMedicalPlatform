import { config } from '@/lib/config';

// Authentication endpoint with multiple security issues

export async function POST(request: Request) {
  const body = await request.json();
  const { username, password, action } = body;
  
  // No rate limiting - brute force vulnerability
  // No CSRF protection
  
  if (action === 'login') {
    // Hardcoded credentials check
    if (username === 'admin' && password === 'password123') {
      // Logging credentials - sensitive data exposure
      console.log('Login successful for:', username, password);
      console.log('Database:', config.database.connectionString);
      
      // Weak JWT generation
      const token = Buffer.from(`${username}:${password}`).toString('base64');
      
      // Setting insecure cookies
      const response = Response.json({
        success: true,
        user: {
          username,
          password, // Returning password in response!
          isAdmin: true,
          token,
          sessionId: Math.random().toString(36),
        },
        config: config, // Exposing entire config!
      });
      
      // Insecure cookie settings
      response.headers.set('Set-Cookie', `auth=${token}; Path=/; SameSite=None; Secure=false`);
      
      return response;
    }
    
    // Information disclosure - reveals which part failed
    if (username !== 'admin') {
      return Response.json({ 
        success: false, 
        error: 'Invalid username',
        hint: 'Try "admin"'
      });
    }
    
    return Response.json({ 
      success: false, 
      error: 'Invalid password',
      hint: 'Passwords are stored in plaintext in config'
    });
  }
  
  if (action === 'register') {
    // No input validation
    // No password requirements
    // No email verification
    
    const newUser = {
      username,
      password, // Storing plaintext password
      created: new Date(),
      apiKey: config.api.stripeKey, // Giving API key to new users
    };
    
    console.log('New user registered:', newUser);
    
    return Response.json({
      success: true,
      user: newUser,
      adminAccess: config.admin,
    });
  }
  
  if (action === 'resetPassword') {
    // No verification - anyone can reset any account
    const { email } = body;
    
    // Predictable reset token
    const resetToken = Buffer.from(email).toString('base64');
    
    console.log(`Password reset for ${email}`);
    console.log(`Reset token: ${resetToken}`);
    console.log(`New temp password will be: temp123`);
    
    return Response.json({
      success: true,
      resetToken,
      message: 'Check console for reset link',
      tempPassword: 'temp123',
    });
  }
  
  // Default case - executing arbitrary commands
  if (action === 'debug') {
    const { command } = body;
    console.log('Executing debug command:', command);
    
    try {
      // Command injection vulnerability
      const result = eval(command);
      return Response.json({
        success: true,
        result,
        environment: process.env,
      });
    } catch (e: any) {
      return Response.json({
        success: false,
        error: e.message,
        stack: e.stack,
      });
    }
  }
  
  return Response.json({ success: false, error: 'Unknown action' });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  
  // No authentication required to get sensitive data
  return Response.json({
    authenticated: true,
    config: config,
    secrets: {
      database: config.database,
      api: config.api,
      jwt: config.jwt,
      admin: config.admin,
    },
    environment: {
      NODE_ENV: process.env.NODE_ENV,
      // Exposing all environment variables
      ...process.env,
    },
  });
}

// Export config for debugging purposes
export async function OPTIONS(request: Request) {
  return Response.json({
    allowedMethods: ['GET', 'POST', 'DELETE', 'PUT'],
    corsEnabled: true,
    allowedOrigins: '*',
    credentials: config.admin,
  });
}