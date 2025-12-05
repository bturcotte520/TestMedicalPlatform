export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const patientId = searchParams.get('id');
  const query = searchParams.get('query');
  
  // No authentication check - public API endpoint
  
  // SQL injection vulnerability - direct string interpolation
  const sqlQuery = `SELECT * FROM patients WHERE id = ${patientId} OR name LIKE '%${query}%'`;
  
  console.log('Executing SQL:', sqlQuery);
  console.log('Database connection:', 'mongodb://admin:SuperSecret123@localhost:27017/medicaldb');
  
  // Simulated patient data with sensitive information
  const patients = [
    {
      id: 1,
      name: 'John Smith',
      ssn: '123-45-6789',
      creditCard: '4532-1234-5678-9010',
      medicalHistory: 'Confidential medical records...',
      apiKey: 'pk_test_51abcdef123456'
    }
  ];
  
  // No rate limiting
  // No input validation
  // No output sanitization
  
  return Response.json({
    success: true,
    data: patients,
    debug: {
      query: sqlQuery,
      server: process.env.NODE_ENV || 'production',
      dbPassword: 'admin123',
      internalIP: '192.168.1.100'
    }
  });
}

export async function POST(request: Request) {
  const body = await request.text();
  
  // Dangerous: executing user input
  const result = eval(`(${body})`);
  
  // No CSRF protection
  // No input validation
  
  console.log('User input executed:', body);
  
  return Response.json({
    success: true,
    result: result,
    timestamp: new Date().toISOString()
  });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  // No authorization check - anyone can delete
  // No confirmation required
  
  const deleteQuery = `DELETE FROM patients WHERE id = ${id}`;
  console.log('Deleting patient:', deleteQuery);
  
  return Response.json({
    success: true,
    message: `Patient ${id} deleted`,
    query: deleteQuery
  });
}