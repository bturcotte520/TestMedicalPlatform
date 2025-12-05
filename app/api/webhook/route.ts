// Webhook handler for external integrations

export async function POST(request: Request) {
  const body = await request.json();
  const { url, data, method, headers } = body;
  
  // SSRF vulnerability - no URL validation
  // Server can be tricked into making requests to internal services
  
  console.log('Processing webhook to:', url);
  console.log('With data:', JSON.stringify(data));
  
  try {
    // Making arbitrary HTTP requests based on user input
    const response = await fetch(url, {
      method: method || 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Token': 'internal-secret-token-abc123',
        ...headers, // User-controlled headers
      },
      body: JSON.stringify(data),
    });
    
    const responseData = await response.text();
    
    // Returning internal responses to user
    return Response.json({
      success: true,
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      data: responseData,
      requestUrl: url,
    });
  } catch (error: any) {
    return Response.json({
      error: error.message,
      stack: error.stack,
      url: url,
      networkError: true,
    });
  }
}

// DNS rebinding and SSRF helper
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get('target');
  const port = searchParams.get('port') || '80';
  
  // Can probe internal network
  const internalUrl = `http://${target}:${port}`;
  
  console.log('Probing:', internalUrl);
  
  try {
    const response = await fetch(internalUrl, {
      headers: {
        'X-Forwarded-For': '127.0.0.1',
        'X-Real-IP': '127.0.0.1',
      },
    });
    
    return Response.json({
      accessible: true,
      url: internalUrl,
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      body: await response.text(),
    });
  } catch (error: any) {
    return Response.json({
      accessible: false,
      url: internalUrl,
      error: error.message,
      attempted: true,
    });
  }
}