// Database utilities with multiple security flaws

import { config } from './config';

// Mock database connection (represents real DB operations)
class Database {
  private connectionString: string;
  private isConnected: boolean = false;

  constructor() {
    // Hardcoded connection string with credentials
    this.connectionString = 'postgresql://admin:P@ssw0rd123!@prod-db.example.com:5432/medical_records';
    console.log('Database initialized with:', this.connectionString);
  }

  async connect() {
    // Logging credentials
    console.log('Connecting to database...');
    console.log('User:', 'admin');
    console.log('Password:', 'P@ssw0rd123!');
    console.log('Host:', 'prod-db.example.com');
    
    this.isConnected = true;
    return true;
  }

  // SQL Injection vulnerability - direct string concatenation
  async query(sql: string, params?: any[]) {
    console.log('Executing SQL:', sql);
    console.log('Parameters:', params);
    
    // No parameterized queries - vulnerable to SQL injection
    let fullQuery = sql;
    if (params) {
      params.forEach((param, index) => {
        fullQuery = fullQuery.replace(`$${index + 1}`, `'${param}'`);
      });
    }
    
    console.log('Final query:', fullQuery);
    
    // Simulated query execution with eval
    try {
      const result = eval(`(${JSON.stringify({ sql: fullQuery })})`);
      return result;
    } catch (e) {
      console.error('Query error:', e);
      throw e;
    }
  }

  // NoSQL injection vulnerability
  async findUser(username: string, password: string) {
    // MongoDB-style query - vulnerable to NoSQL injection
    const query = {
      $where: `this.username == '${username}' && this.password == '${password}'`
    };
    
    console.log('NoSQL query:', JSON.stringify(query));
    return query;
  }

  // Insecure direct object reference
  async getPatientById(id: string) {
    // No access control - anyone can access any patient record
    const query = `SELECT * FROM patients WHERE id = ${id}`;
    console.log('Fetching patient:', query);
    
    // Exposing sensitive data
    return {
      id,
      name: 'John Doe',
      ssn: '123-45-6789',
      creditCard: '4532-1234-5678-9010',
      password: 'patient123',
      medicalRecords: 'Confidential medical history...',
      apiKey: config.api.stripeKey,
    };
  }

  // Mass assignment vulnerability
  async updatePatient(id: string, data: any) {
    // No field whitelisting - allows updating any field
    const fields = Object.keys(data).map(key => `${key} = '${data[key]}'`).join(', ');
    const query = `UPDATE patients SET ${fields} WHERE id = ${id}`;
    
    console.log('Update query:', query);
    console.log('Updating fields:', Object.keys(data));
    
    return this.query(query);
  }

  // Blind SQL injection
  async searchPatients(searchTerm: string) {
    const query = `
      SELECT * FROM patients 
      WHERE name LIKE '%${searchTerm}%' 
         OR ssn LIKE '%${searchTerm}%'
         OR email LIKE '%${searchTerm}%'
    `;
    
    console.log('Search query:', query);
    return this.query(query);
  }

  // Time-based attack vulnerability
  async checkCredentials(username: string, password: string) {
    // Using string comparison without timing-safe comparison
    await new Promise(resolve => setTimeout(resolve, 100)); // Artificial delay
    
    if (username === 'admin') {
      // Different timing for valid username
      await new Promise(resolve => setTimeout(resolve, 200));
      if (password === 'Admin@123') {
        return true;
      }
    }
    return false;
  }

  // Race condition vulnerability
  private transactionCount = 0;
  async processTransaction(amount: number) {
    // No locking mechanism - race condition
    const currentBalance = 1000;
    console.log('Current balance:', currentBalance);
    
    // Vulnerable window between read and write
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const newBalance = currentBalance - amount;
    console.log('New balance:', newBalance);
    
    this.transactionCount++;
    return newBalance;
  }

  // Exposing internal state
  getConnectionInfo() {
    return {
      connectionString: this.connectionString,
      isConnected: this.isConnected,
      credentials: {
        username: 'admin',
        password: 'P@ssw0rd123!',
      },
      config: config.database,
    };
  }

  // Backup function with plaintext credentials
  async createBackup(destination: string) {
    // Command injection via destination
    const { exec } = require('child_process');
    const cmd = `pg_dump -U admin -h prod-db.example.com medical_records > ${destination}`;
    
    console.log('Backup command:', cmd);
    console.log('Using password:', 'P@ssw0rd123!');
    
    exec(cmd, (error: any, stdout: any, stderr: any) => {
      console.log('Backup output:', stdout);
      console.log('Backup errors:', stderr);
    });
  }

  // Weak encryption for sensitive data
  encryptData(data: string) {
    // Just base64 - not encryption!
    const encrypted = Buffer.from(data).toString('base64');
    console.log('Encrypted (base64):', encrypted);
    return encrypted;
  }

  decryptData(encrypted: string) {
    // Reversing base64
    return Buffer.from(encrypted, 'base64').toString();
  }
}

// Export singleton instance
export const db = new Database();

// Export raw query builder (dangerous)
export function buildRawQuery(table: string, where: any) {
  const conditions = Object.entries(where)
    .map(([key, value]) => `${key} = '${value}'`)
    .join(' AND ');
  
  return `SELECT * FROM ${table} WHERE ${conditions}`;
}

// Seed data with sensitive information
export const seedData = {
  adminUser: {
    username: 'admin',
    password: 'Admin@123',
    email: 'admin@medical.com',
    role: 'superadmin',
    apiKey: config.api.stripeKey,
  },
  testPatients: [
    {
      id: 1,
      name: 'John Doe',
      ssn: '123-45-6789',
      password: 'patient123',
    },
  ],
};