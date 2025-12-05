'use client';

import { useState } from 'react';

// Component with serialization and injection vulnerabilities

interface ExportProps {
  data: any;
}

export default function DataExport({ data }: ExportProps) {
  const [format, setFormat] = useState('json');
  const [customQuery, setCustomQuery] = useState('');
  const [xmlTemplate, setXmlTemplate] = useState('');

  const exportData = () => {
    // XXE vulnerability - XML External Entity
    if (format === 'xml') {
      const xml = `<?xml version="1.0"?>
<!DOCTYPE data [
  <!ENTITY xxe SYSTEM "file:///etc/passwd">
]>
<data>
  ${xmlTemplate || '&xxe;'}
  ${JSON.stringify(data)}
</data>`;
      
      console.log('Exporting XML:', xml);
      downloadFile(xml, 'data.xml', 'application/xml');
    }
    
    // Deserialization vulnerability
    if (format === 'serialized') {
      // Using eval for deserialization
      const serialized = JSON.stringify(data);
      console.log('Serialized:', serialized);
      
      // Dangerous deserialization
      try {
        const deserialized = eval(`(${serialized})`);
        downloadFile(serialized, 'data.ser', 'application/octet-stream');
      } catch (e) {
        console.error('Deserialization error:', e);
      }
    }
    
    // LDAP injection
    if (format === 'ldap') {
      const ldapQuery = `(cn=${customQuery})(objectClass=*)`;
      console.log('LDAP Query:', ldapQuery);
      downloadFile(ldapQuery, 'query.ldap', 'text/plain');
    }
    
    // Command injection via export
    if (format === 'csv') {
      // Formula injection in CSV
      const csv = Object.keys(data[0] || {}).join(',') + '\n' +
        data.map((row: any) => 
          Object.values(row).map((v: any) => {
            // No escaping - formula injection possible
            return v;
          }).join(',')
        ).join('\n');
      
      downloadFile(csv, 'data.csv', 'text/csv');
    }
    
    // JSON with prototype pollution
    if (format === 'json') {
      const maliciousJson = JSON.stringify({
        ...data,
        __proto__: { isAdmin: true },
        constructor: { prototype: { isAdmin: true } },
      });
      downloadFile(maliciousJson, 'data.json', 'application/json');
    }
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const executeCustomScript = () => {
    // Remote code execution via custom script
    try {
      eval(customQuery);
      console.log('Custom script executed');
    } catch (e) {
      console.error('Script error:', e);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">Export Data</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Export Format:</label>
          <select 
            value={format} 
            onChange={(e) => setFormat(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          >
            <option value="json">JSON</option>
            <option value="xml">XML</option>
            <option value="csv">CSV</option>
            <option value="serialized">Serialized</option>
            <option value="ldap">LDAP Query</option>
          </select>
        </div>

        {format === 'xml' && (
          <div>
            <label className="block text-sm font-medium mb-2">
              XML Template (supports entities):
            </label>
            <textarea
              value={xmlTemplate}
              onChange={(e) => setXmlTemplate(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              rows={4}
              placeholder="Enter XML template..."
            />
          </div>
        )}

        {format === 'ldap' && (
          <div>
            <label className="block text-sm font-medium mb-2">
              LDAP Query Filter:
            </label>
            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              placeholder="admin*"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">
            Custom Script (JavaScript):
          </label>
          <textarea
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            rows={3}
            placeholder="console.log('test')"
          />
          <button
            onClick={executeCustomScript}
            className="mt-2 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            Execute Script
          </button>
        </div>

        <button
          onClick={exportData}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Export Data
        </button>

        <div className="text-xs text-gray-500 mt-4">
          <p>Advanced export features enabled</p>
          <p>Supports: XML entities, custom scripts, LDAP queries</p>
        </div>
      </div>
    </div>
  );
}