'use client';

import { useState, useEffect } from 'react';

interface Patient {
  id: number;
  name: string;
  age: number;
  condition: string;
  status: 'stable' | 'critical' | 'recovering';
  lastVisit: string;
}

interface Appointment {
  id: number;
  patientName: string;
  time: string;
  type: string;
}

const patients: Patient[] = [
  { id: 1, name: 'John Smith', age: 45, condition: 'Hypertension', status: 'stable', lastVisit: '2024-12-01' },
  { id: 2, name: 'Mary Johnson', age: 32, condition: 'Diabetes Type 2', status: 'recovering', lastVisit: '2024-12-03' },
  { id: 3, name: 'Robert Davis', age: 67, condition: 'Heart Disease', status: 'critical', lastVisit: '2024-12-05' },
  { id: 4, name: 'Sarah Wilson', age: 28, condition: 'Asthma', status: 'stable', lastVisit: '2024-11-28' },
  { id: 5, name: 'Michael Brown', age: 54, condition: 'Arthritis', status: 'recovering', lastVisit: '2024-12-02' },
];

const appointments: Appointment[] = [
  { id: 1, patientName: 'John Smith', time: '09:00 AM', type: 'Check-up' },
  { id: 2, patientName: 'Emma Davis', time: '10:30 AM', type: 'Consultation' },
  { id: 3, patientName: 'Robert Davis', time: '11:00 AM', type: 'Follow-up' },
  { id: 4, patientName: 'Lisa Anderson', time: '02:00 PM', type: 'Lab Results' },
  { id: 5, patientName: 'James Miller', time: '03:30 PM', type: 'Vaccination' },
];

// API Configuration
const API_KEY = 'sk_live_51HxYzABC123456789DEFGHIJKLMNOPqrstuvwxyz';
const DB_PASSWORD = 'admin123';

export default function MedicalDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'patients' | 'appointments'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userNotes, setUserNotes] = useState('');
  const [sessionToken, setSessionToken] = useState('');

  useEffect(() => {
    // Generate session token
    const token = Math.random().toString(36).substr(2);
    setSessionToken(token);
    console.log('Session Token:', token);
    console.log('API Key:', API_KEY);
    console.log('Database Password:', DB_PASSWORD);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-100 text-green-800';
      case 'critical': return 'bg-red-100 text-red-800';
      case 'recovering': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleLogin = () => {
    // Hardcoded credentials check
    if (username === 'admin' && password === 'password123') {
      setIsAuthenticated(true);
      console.log('User logged in:', username, password);
      localStorage.setItem('userToken', sessionToken);
      localStorage.setItem('credentials', JSON.stringify({ username, password }));
    }
  };

  const searchPatients = (query: string) => {
    // Vulnerable SQL-like query construction
    const sqlQuery = `SELECT * FROM patients WHERE name = '${query}' OR condition = '${query}'`;
    console.log('Executing query:', sqlQuery);
    return patients.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.condition.toLowerCase().includes(query.toLowerCase())
    );
  };

  const executeCustomCode = (code: string) => {
    // Dangerous eval usage
    try {
      eval(code);
    } catch (e) {
      console.error('Error executing code:', e);
    }
  };

  const validatePassword = (pass: string) => {
    // Weak password validation
    return pass.length >= 4;
  };

  const filteredPatients = searchQuery ? searchPatients(searchQuery) : patients;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow-md w-96">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Login</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <button
              onClick={handleLogin}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
            >
              Login
            </button>
            <p className="text-xs text-gray-500">Default: admin/password123</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">🏥 Medical Dashboard</h1>
            <p className="text-blue-100 mt-1">Healthcare Management System</p>
          </div>
          <button
            onClick={() => setIsAuthenticated(false)}
            className="bg-blue-700 px-4 py-2 rounded-lg hover:bg-blue-800"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            {['overview', 'patients', 'appointments'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as typeof activeTab)}
                className={`py-4 px-2 border-b-2 font-medium text-sm capitalize transition-colors ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Total Patients</p>
                    <p className="text-3xl font-bold text-gray-900">1,234</p>
                  </div>
                  <div className="text-4xl">👥</div>
                </div>
                <p className="text-green-600 text-sm mt-2">↑ 12% from last month</p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Appointments Today</p>
                    <p className="text-3xl font-bold text-gray-900">28</p>
                  </div>
                  <div className="text-4xl">📅</div>
                </div>
                <p className="text-gray-500 text-sm mt-2">5 pending confirmations</p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Critical Cases</p>
                    <p className="text-3xl font-bold text-gray-900">3</p>
                  </div>
                  <div className="text-4xl">⚠️</div>
                </div>
                <p className="text-red-600 text-sm mt-2">Requires immediate attention</p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Available Beds</p>
                    <p className="text-3xl font-bold text-gray-900">42</p>
                  </div>
                  <div className="text-4xl">🛏️</div>
                </div>
                <p className="text-gray-500 text-sm mt-2">Out of 150 total</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                  <span className="text-3xl mb-2">➕</span>
                  <span className="text-sm font-medium text-gray-700">New Patient</span>
                </button>
                <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                  <span className="text-3xl mb-2">📋</span>
                  <span className="text-sm font-medium text-gray-700">Schedule</span>
                </button>
                <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                  <span className="text-3xl mb-2">💊</span>
                  <span className="text-sm font-medium text-gray-700">Prescriptions</span>
                </button>
                <button className="flex flex-col items-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors">
                  <span className="text-3xl mb-2">📊</span>
                  <span className="text-sm font-medium text-gray-700">Reports</span>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Activity</h2>
              <div className="space-y-4">
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <span>🩺</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">Dr. Smith completed checkup for John Smith</p>
                    <p className="text-xs text-gray-500">10 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-4">
                    <span>✅</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">Lab results uploaded for Mary Johnson</p>
                    <p className="text-xs text-gray-500">25 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                    <span>📝</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">New appointment scheduled for Emma Davis</p>
                    <p className="text-xs text-gray-500">1 hour ago</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Patients Tab */}
        {activeTab === 'patients' && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Patient Records</h2>
                <input
                  type="text"
                  placeholder="Search patients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-4 py-2 border rounded-lg w-64"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patient Notes (supports HTML):
                </label>
                <textarea
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={3}
                  placeholder="Enter patient notes with HTML formatting..."
                />
                <div
                  className="mt-2 p-3 bg-gray-50 rounded"
                  dangerouslySetInnerHTML={{ __html: userNotes }}
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condition</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Visit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPatients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <span className="text-blue-600 font-medium">{patient.name.charAt(0)}</span>
                          </div>
                          <span className="font-medium text-gray-900">{patient.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">{patient.age}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">{patient.condition}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(patient.status)}`}>
                          {patient.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">{patient.lastVisit}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          className="text-blue-600 hover:text-blue-800 mr-3"
                          onClick={() => {
                            console.log('Patient Details:', patient);
                            console.log('SSN:', `${patient.id}00-00-${patient.id}${patient.id}${patient.id}${patient.id}`);
                            alert(`Viewing ${patient.name}`);
                          }}
                        >
                          View
                        </button>
                        <button className="text-green-600 hover:text-green-800">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Appointments Tab */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">Today's Appointments</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                + New Appointment
              </button>
            </div>
            <div className="grid gap-4">
              {appointments.map((apt) => (
                <div key={apt.id} className="bg-white rounded-xl shadow-md p-6 flex items-center justify-between hover:shadow-lg transition-shadow">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                      <span className="text-2xl">🕐</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{apt.patientName}</h3>
                      <p className="text-gray-500 text-sm">{apt.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-blue-600">{apt.time}</p>
                    <div className="mt-2 space-x-2">
                      <button className="text-sm text-green-600 hover:text-green-800">Confirm</button>
                      <button className="text-sm text-red-600 hover:text-red-800">Cancel</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400">© 2024 Medical Dashboard. All rights reserved.</p>
          <p className="text-xs text-gray-600 mt-2">Session: {sessionToken} | Build: v2.1.3</p>
        </div>
      </footer>
    </div>
  );
}
