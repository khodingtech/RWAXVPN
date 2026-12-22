# RWAXVPN Desktop App - Post Build Instructions

## Prerequisites

- Node.js 18+ and npm 9+
- Go 1.20+ (for node agent)
- Windows SDK (for native VPN integration)
- electron-builder dependencies (see below)

## Setup Steps

### 1. Install Dependencies

```bash
cd app
npm install
cd node-api-server
npm install
cd ../node-agent
go mod tidy
```

### 2. Build Node API Server

```bash
cd app/node-api-server
npm run build
```

### 3. Build Go Node Agent

```bash
cd app/node-agent
# For Windows
go build -o dist/agent.exe main.go

# For other platforms
# go build -o dist/agent main.go
```

### 4. Build Electron Application

```bash
cd app
npm run build
```

### 5. Build Installer

```bash
# Windows installer
npm run electron:build:win

# This will create:
# dist-electron/RWAXVPN-1.0.0-setup.exe
# dist-electron/RWAXVPN-1.0.0-portable.exe
```

## Dependencies for electron-builder on Windows

```bash
# Install Windows build tools
npm install --global windows-build-tools

# Or manually install
# - Python 3.x
# - Visual Studio Build Tools 2022
# - Windows SDK
```

## File Structure After Build

```
app/
├── dist/
│   ├── main.js
│   ├── preload.js
│   └── renderer/
│       ├── index.html
│       └── assets/
├── dist-electron/
│   ├── RWAXVPN-1.0.0-setup.exe
│   ├── RWAXVPN-1.0.0-portable.exe
│   └── win-unpacked/
│       ├── RWAXVPN.exe
│       ├── node-api-server/
│       └── node-agent/
└── node_modules/
```

## Testing the Built Application

```bash
# Run the built application
npm run preview

# Or run the unpacked executable
# Open dist-electron/win-unpacked/RWAXVPN.exe
```

## Distribution

### Windows Installation

The generated installer (`RWAXVPN-1.0.0-setup.exe`) will:

1. Install to `C:\Program Files\RWAXVPN\`
2. Create desktop and start menu shortcuts
3. Set up auto-start on boot (with user option)
4. Create app data directory in `%APPDATA%\RWAXVPN`

### Uninstallation

The uninstaller will:
- Remove all application files
- Remove shortcuts
- Delete registry entries
- Remove auto-start configuration
- Ask user whether to keep app data

## Troubleshooting

### Build Errors

1. **Node.js API Server**: Ensure TypeScript is installed globally or run `npm install`
2. **Go Agent**: Check Go version is 1.20+
3. **Electron Builder**: Install windows-build-tools

### Runtime Errors

1. **API Server Not Starting**: Check if port 3000 is available
2. **Node Agent Not Found**: Verify the agent binary exists in the resources folder
3. **Database Errors**: Check `%APPDATA%\RWAXVPN` directory permissions

### VPN Integration

For full WireGuard integration on Windows:

1. Install WireGuard Windows client
2. The application will use the system WireGuard service
3. Administrator privileges required for VPN operations

## Customization

### Branding

Edit the following files to customize branding:
- `app/resources/icon.svg` - Main application icon
- `app/src/renderer/splash.html` - Splash screen
- `app/resources/installer-header.bmp` - Installer header
- `app/resources/installer-sidebar.bmp` - Installer sidebar

### Configuration

Modify `app/src/main.ts` to adjust:
- API server port
- Node agent configuration
- Window dimensions
- Feature flags

## Next Steps

After successful build:

1. Test the installer on a clean Windows machine
2. Verify all VPN features work
3. Test kill switch functionality
4. Verify data metering accuracy
5. Test server selection and connection
6. Check auto-start on reboot

## Support

For issues or questions, refer to the main project documentation in `docs/`.
