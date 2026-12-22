# RWAXVPN Desktop Application

Professional Windows desktop VPN application with WireGuard integration, built with Electron + React.

## Overview

RWAXVPN Desktop is a complete, standalone Windows VPN application that provides:

- **Secure Connection**: WireGuard VPN protocol for fast, secure connections
- **Interactive Map**: Visual server selection with Leaflet maps
- **Real-time Monitoring**: Live data usage meter
- **Privacy Protection**: Kill switch, DNS leak protection, IPv6 blocking
- **Professional UI**: Modern dark theme with branded splash screen
- **Embedded Services**: All backend services bundled in the application

## Features

### Core VPN Features
- WireGuard protocol integration
- Interactive world map for server selection
- Live data usage tracking
- Kill switch on connection drops
- DNS leak protection
- IPv6 leak protection
- WebRTC protection

### User Experience
- Branded splash screen with loading animation
- One-tap connect/disconnect
- Auto-connect on system startup
- System tray integration
- Dark modern theme
- Onboarding flow for new users

### Technical Implementation
- Electron 28+ desktop shell
- React 18 with TypeScript
- Zustand state management
- SQLite embedded database
- Node.js API server (bundled)
- Go node agent (bundled)
- Leaflet for interactive maps

## Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- Go 1.20+ (optional, for node agent development)
- Windows SDK (for native VPN integration)
- Electron-builder dependencies

### Installation

```bash
# 1. Navigate to app directory
cd app

# 2. Install dependencies
npm install

# 3. Build the application
npm run build

# 4. Build installer
npm run electron:build:win
```

The installer will be created at `dist-electron/RWAXVPN-1.0.0-setup.exe`

## Project Structure

```
app/
├── src/
│   ├── main.ts                    # Electron main process
│   ├── preload.ts                 # Electron preload script
│   └── renderer/                  # React application
│       ├── main.tsx               # React entry point
│       ├── App.tsx                # Main app component
│       ├── pages/                 # Page components
│       │   ├── Dashboard.tsx      # Main connection interface
│       │   ├── ServerMap.tsx      # Interactive server map
│       │   ├── Settings.tsx       # Configuration settings
│       │   ├── Login.tsx          # User login
│       │   ├── Register.tsx       # User registration
│       │   └── Onboarding.tsx     # User onboarding
│       ├── store/                 # State management
│       │   └── authStore.ts       # Authentication state
│       ├── contexts/              # React contexts
│       │   └── AuthContext.tsx    # Auth context
│       ├── components/            # Reusable components
│       ├── index.css              # Global styles
│       └── index.html             # HTML template
├── node-api-server/               # Embedded API server
│   ├── src/
│   │   └── server.ts              # Express API server
│   ├── package.json
│   └── tsconfig.json
├── node-agent/                    # Go node agent (optional)
├── resources/                     # Icons, installers, branding
│   ├── icon.svg                   # Application icon
│   ├── installer.nsh              # NSIS installer script
│   └── splash.html                # Splash screen
├── package.json                   # Electron dependencies
├── tsconfig.json                  # TypeScript configuration
└── POST_BUILD_INSTRUCTIONS.md     # Build guide
```

## Development

### Running in Development Mode

```bash
# Install dependencies
npm install

# Run development servers
npm run dev

# This starts:
# - Vite dev server for React (port 5173)
# - Electron main process
```

### Building for Production

```bash
# Build the React app
npm run build

# Build the Node API server
cd node-api-server && npm run build && cd ..

# Build the Electron app
npm run build
```

### Creating Installers

```bash
# Windows installer
npm run electron:build:win

# macOS installer
npm run electron:build:mac

# Linux installer
npm run electron:build:linux
```

## API Server

The application includes an embedded Node.js API server that handles:

- Authentication (JWT-based)
- User management
- Device registration
- Peer provisioning
- Usage metering
- Server catalogue

The server runs on port 3000 and uses SQLite for data storage.

### API Endpoints

```
GET  /healthz                    - Health check
GET  /api/v1/nodes               - List available servers
POST /api/v1/auth/login          - User login
POST /api/v1/auth/register       - User registration
GET  /api/v1/users/:id/devices   - List user devices
POST /api/v1/devices             - Register new device
POST /api/v1/peers               - Create VPN peer
GET  /api/v1/usage/:userId       - Get usage data
POST /api/v1/usage               - Update usage data
```

## Node Agent (Optional)

The optional Go node agent can be bundled for advanced VPN features:

- WireGuard interface management
- Real-time usage reporting
- Peer lifecycle management
- Automatic reconnection

Build the agent with:
```bash
cd node-agent
go build -o dist/agent.exe main.go
```

## Installation Details

### Windows Installation

The installer creates:

- **Program Files**: `C:\Program Files\RWAXVPN\`
- **App Data**: `%APPDATA%\RWAXVPN\`
- **Desktop Shortcut**: RWAXVPN on desktop
- **Start Menu**: RWAXVPN in start menu
- **Auto-start**: Registry entry for startup

### Configuration Storage

All configuration is stored in `%APPDATA%\RWAXVPN\`:

```
%APPDATA%\RWAXVPN\
├── api-config.json      # API server configuration
├── config.json          # Node agent configuration
├── rwaxvpn.db          # SQLite database
├── devices/            # Device configurations
└── logs/               # Application logs
```

### Uninstallation

The uninstaller:
- Removes all application files
- Cleans up shortcuts
- Removes registry entries
- Removes auto-start configuration
- Prompts to keep/delete app data

## Technical Details

### Architecture

```
┌─────────────────────────────────────────┐
│         Electron Main Process           │
│  ├── Window management                  │
│  ├── API Server (Node.js)               │
│  ├── Node Agent (Go)                    │
│  └── Service management                 │
└─────────────────────────────────────────┘
               │
               │ IPC
               ▼
┌─────────────────────────────────────────┐
│       Electron Renderer (React)         │
│  ├── Dashboard                          │
│  ├── Server Map                         │
│  ├── Settings                           │
│  └── Auth pages                         │
└─────────────────────────────────────────┘
               │
               │ HTTP/WS
               ▼
┌─────────────────────────────────────────┐
│      Backend Services (Embedded)        │
│  ├── SQLite Database                    │
│  ├── Node.js API Server                 │
│  └── Node Agent                         │
└─────────────────────────────────────────┘
```

### Dependencies

**Core:**
- Electron 28+ - Desktop shell
- React 18 + TypeScript - UI
- Zustand - State management
- Axios - HTTP client
- Leaflet - Interactive maps

**Backend:**
- Express.js - API server
- SQLite - Embedded database
- Bcrypt - Password hashing
- JWT - Authentication

**Build:**
- electron-builder - Installer creation
- Vite - Build tool
- Tailwind CSS - Styling

## Security

- **Zero-knowledge architecture**: Private keys never leave the device
- **Encrypted storage**: Sensitive data encrypted at rest
- **Rate limiting**: API endpoints protected
- **JWT rotation**: Token-based authentication
- **Kill switch**: Automatic protection on drops

## Branding

Customize the application by editing:

1. **Icons**: `resources/icon.svg` (256x256)
2. **Splash Screen**: `src/renderer/splash.html`
3. **Installer Graphics**: `resources/installer-*.bmp`
4. **Branding Colors**: `tailwind.config.js`

## Troubleshooting

### Common Issues

1. **Build fails**: Install windows-build-tools
2. **API server won't start**: Check port 3000 availability
3. **Node agent not found**: Build the Go agent and copy to resources
4. **Database errors**: Check app data directory permissions

### Debugging

```bash
# Enable debugging
npm run dev

# View Electron logs
electron --enable-logging

# View React logs
Open browser devtools (F12)
```

## License

Personal use only. Don't redistribute.

## Contributing

This is a personal project. For issues or feature requests, contact the maintainer.

## Acknowledgments

- Electron team for the desktop framework
- React community for the amazing ecosystem
- WireGuard for the VPN protocol
- Leaflet for the mapping library