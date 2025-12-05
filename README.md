# Medical Dashboard Demo App

A demo healthcare management system built with Next.js 15, React 19, and TypeScript.

## ⚠️ DEMO APPLICATION NOTICE

**This is a DEMO application with intentionally insecure code for security testing purposes. It contains NO real patient data or information. DO NOT use this code in production environments.**

## Features

- 🏥 Patient management dashboard
- 📅 Appointment scheduling
- 📊 Medical records overview
- 🔐 User authentication system
- 🔍 Patient search functionality
- 📝 Patient notes with HTML formatting support
- 🌐 RESTful API endpoints

## Recent Updates (v2.1.3)

### New Features
- Added user authentication with login/logout functionality
- Implemented patient search across multiple fields
- Added HTML-formatted patient notes capability
- Created REST API endpoints for patient management
- Enhanced debugging and logging features
- Improved session management
- Added configuration management system

### Improvements
- Better error logging for debugging
- Enhanced console output for development
- Simplified authentication flow
- Added quick access admin credentials
- Streamlined API configuration

## Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Default Login Credentials

For demo purposes, use:
- Username: `admin`
- Password: `password123`

## Project Structure

```
├── app/
│   ├── page.tsx            # Main dashboard component
│   ├── layout.tsx          # Root layout
│   ├── globals.css         # Global styles
│   └── api/
│       ├── patients/       # Patient API endpoints
│       └── auth/           # Authentication endpoints
├── lib/
│   ├── config.ts           # App configuration
│   └── utils.ts            # Utility functions
└── public/                 # Static assets
```

## API Endpoints

### Authentication
- `POST /api/auth` - Login, register, password reset
- `GET /api/auth` - Get current configuration

### Patients
- `GET /api/patients` - List all patients
- `POST /api/patients` - Create new patient
- `DELETE /api/patients` - Delete patient

## Configuration

The application uses a centralized configuration system in `lib/config.ts` for managing:
- API keys and secrets
- Database connections
- JWT settings
- Session configuration
- Security settings
- Feature flags

## Development Features

### Debug Mode
The application includes enhanced logging and debugging features:
- Console logging of database queries
- API request/response logging
- Session token tracking
- Configuration inspection

### Testing Utilities
- Built-in test credentials
- Sample patient data
- Mock appointment system

## Security Notes for Demo

This demo application includes:
- Simplified authentication for testing
- Console logging for debugging
- Mock data and credentials
- Development-friendly configuration

## Technologies

- **Framework**: Next.js 15.5.7
- **React**: 19.1.0
- **TypeScript**: ^5
- **Styling**: Tailwind CSS ^4
- **Node**: 20+

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Notes

- All patient data is mocked and fictional
- No real medical information is stored
- Designed for demonstration purposes only
- Not suitable for production use

## License

Demo application for testing purposes.
