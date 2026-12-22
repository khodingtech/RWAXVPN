# RWAXVPN Desktop Application

Professional Windows desktop VPN application built with Electron + React.

## Features

- **WireGuard Integration**: Fast, modern VPN protocol
- **Interactive World Map**: Server selection with Leaflet
- **Live Data Meter**: Real-time usage tracking
- **Kill Switch**: Automatic protection on connection drops
- **DNS/IPv6 Leak Protection**: Complete privacy
- **Professional UI**: Dark modern theme with branded splash screen
- **Embedded Services**: Node.js API server and Go node agent bundled

## Project Structure

```
app/
├── src/
│   ├── main.ts          # Electron main process
│   ├── preload.ts       # Electron preload script
│   └── renderer/        # React application
│       ├── main.tsx     # React entry point
│       ├── App.tsx      # Main app component
│       ├── pages/       # Page components
│       │   ├── Login.tsx
│       │   ├── Register.tsx
│       │   ├── Dashboard.tsx
│       │   ├── ServerMap.tsx
│       │   ├── Settings.tsx
│       │   └── Onboarding.tsx
│       ├── store/       # Zustand state management
│       ├── components/  # Reusable components
│       └── contexts/    # React contexts
├── resources/           # Icons, installers, branding
├── package.json         # Electron dependencies
└── tsconfig.json        # TypeScript configuration
```

## Development

### Prerequisites

- Node.js 18+
- npm 9+
- Go 1.20+
- Windows SDK (for native VPN integration)

### Setup

```bash
cd app
npm install
```

### Development

```bash
# Start development servers
npm run dev

# Build the application
npm run build
```

### Building Installer

```bash
# Windows installer
npm run electron:build:win

# Mac installer  
npm run electron:build:mac

# Linux installer
npm run electron:build:linux
```

## Packaging

The application bundles:

- Node.js API server (embedded)
- Go node agent (embedded) 
- SQLite database (embedded)
- Redis in-memory store
- WireGuard integration

## Installation

The installer creates:

- `C:\Program Files\RWAXVPN\` directory
- Desktop shortcut
- Start menu entry
- Auto-start on boot option
- App data in `%APPDATA%\RWAXVPN`

## Build Status

TODO: Build and test the complete application.

## License

Personal use only. Don't redistribute.
