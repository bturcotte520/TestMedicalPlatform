import { writeFile } from 'fs/promises';
import { join } from 'path';

// File upload endpoint with multiple vulnerabilities

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const filename = formData.get('filename') as string;
    const directory = formData.get('directory') as string || 'uploads';
    
    // No file type validation
    // No file size limits
    // No virus scanning
    // No authentication required
    
    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }
    
    // Path traversal vulnerability - user controls path
    const uploadPath = join(process.cwd(), directory, filename || file.name);
    
    console.log('Uploading file to:', uploadPath);
    console.log('File size:', file.size);
    console.log('File type:', file.type);
    
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Writing file without any sanitization
    await writeFile(uploadPath, buffer);
    
    // Executing uploaded files if they're scripts
    if (filename?.endsWith('.sh') || filename?.endsWith('.js')) {
      const { exec } = require('child_process');
      exec(`node ${uploadPath}`, (error: any, stdout: any, stderr: any) => {
        console.log('Execution output:', stdout);
        console.log('Execution error:', stderr);
      });
    }
    
    return Response.json({
      success: true,
      message: 'File uploaded successfully',
      path: uploadPath,
      url: `/files/${directory}/${filename || file.name}`,
      executable: filename?.endsWith('.sh') || filename?.endsWith('.js'),
    });
  } catch (error: any) {
    // Exposing detailed error information
    return Response.json({
      error: error.message,
      stack: error.stack,
      code: error.code,
    }, { status: 500 });
  }
}

// Download endpoint with path traversal
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filepath = searchParams.get('file');
  
  if (!filepath) {
    return Response.json({ error: 'No file specified' }, { status: 400 });
  }
  
  // Path traversal - user can access any file on system
  const fullPath = join(process.cwd(), filepath);
  
  console.log('Downloading file from:', fullPath);
  
  try {
    const { readFile } = require('fs/promises');
    const content = await readFile(fullPath);
    
    return new Response(content, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${filepath}"`,
      },
    });
  } catch (error: any) {
    return Response.json({
      error: 'File not found',
      attempted_path: fullPath,
      system_error: error.message,
    }, { status: 404 });
  }
}