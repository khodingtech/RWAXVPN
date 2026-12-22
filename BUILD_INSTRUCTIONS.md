# RWAXVPN Desktop Application - Build Instructions

This document provides step-by-step instructions to build the complete Windows VPN desktop application.

## Prerequisites

### Required Software

1. **Node.js 18+**
   - Download: https://nodejs.org/
   - Verify: `node --version` and `npm --version`

2. **Go 1.20+** (Optional, for node agent)
   - Download: https://golang.org/dl/
   - Verify: `go version`

3. **Windows SDK**
   - Download: https://developer.microsoft.com/en-us/windows/downloads/windows-sdk/
   - Required for native VPN integration

4. **Python 3.x**
   - Required for electron-builder native modules

### Install Windows Build Tools

Open PowerShell as Administrator and run:

```powershell
npm install --global windows-build-tools
```

Or manually install:
- Visual Studio Build Tools 2022
- Windows 10/11 SDK
- Python 3.x

## Step 1: Project Setup

```bash
# Navigate to app directory
cd app

# Install main dependencies
npm install

# Install API server dependencies
cd node-api-server
npm install

# Install React renderer dependencies
cd ../src/renderer
npm install

# Return to app root
cd ../../
```

## Step 2: Build Node API Server

```bash
cd node-api-server

# Build TypeScript to JavaScript
npm run build

# Verify dist folder was created
dir dist
```

## Step 3: Build Go Node Agent (Optional)

```bash
cd ../node-agent

# Build for Windows
go build -o dist/agent.exe main.go

# Or for other platforms
# go build -o dist/agent main.go
```

## Step 4: Build React Application

```bash
cd ../src/renderer

# Build the React app
npm run build

# This creates dist folder with bundled assets
```

## Step 5: Build Electron Application

```bash
cd ../..

# Build the Electron app
npm run build

# This creates dist folder with main process and renderer
```

## Step 6: Build Installer

```bash
# Build Windows installer
npm run electron:build:win

# This creates:
# - dist-electron/RWAXVPN-1.0.0-setup.exe
# - dist-electron/RWAXVPN-1.0.0-portable.exe
```

## Step 7: Test the Application

```bash
# Run the built application
npm run preview

# Or run the unpacked executable directly
# dist-electron/win-unpacked/RWAXVPN.exe
```

## File Structure After Build

```
app/
├── dist/
│   ├── main.js                    # Electron main process
│   ├── preload.js                 # Preload script
│   └── renderer/                  # React build
│       ├── index.html
│       └── assets/
├── dist-electron/                 # Electron builder output
│   ├── RWAXVPN-1.0.0-setup.exe
│   ├── RWAXVPN-1.0.0-portable.exe
│   └── win-unpacked/             # Unpacked application
│       ├── RWAXVPN.exe
│       ├── resources/
│       ├── node-api-server/
│       └── node-agent/
├── node_modules/
├── node-api-server/
│   └── dist/
│       └── server.js
└── src/
    └── renderer/
        └── dist/
```

## Distribution

### What Gets Installed

The installer (`RWAXVPN-1.0.0-setup.exe`) will:

1. **Install Location**: `C:\Program Files\RWAXVPN\`
2. **Desktop Shortcut**: RWAXVPN on desktop
3. **Start Menu**: RWAXVPN in start menu
4. **Auto-start**: Registry entry for Windows startup
5. **App Data**: `%APPDATA%\RWAXVPN\` (settings, database)

### Uninstallation

The uninstaller will:
- Remove all application files
- Clean up shortcuts
- Remove registry entries
- Remove auto-start configuration
- Prompt user to keep/delete app data

## Troubleshooting

### Build Failures

**Problem**: `electron-builder` fails to build

**Solution**: Install windows-build-tools
```powershell
npm install --global windows-build-tools
```

**Problem**: TypeScript compilation errors

**Solution**: Clear node_modules and reinstall
```bash
rm -rf node_modules
npm install
```

**Problem**: API server won't start

**Solution**: Check if port 3000 is available
```bash
netstat -ano | findstr :3000
```

### Runtime Issues

**Problem**: Application won't start

**Solution**: Run from command line to see errors
```bash
cd dist-electron/win-unpacked
RWAXVPN.exe --enable-logging
```

**Problem**: Database errors

**Solution**: Check app data directory permissions
- Open `%APPDATA%\RWAXVPN`
- Ensure you have read/write permissions

**Problem**: Node agent not found

**Solution**: Build the Go agent and copy to resources
```bash
cd node-agent
go build -o dist/agent.exe main.go
```

## Customization

### Branding

1. **Application Icon**: Edit `resources/icon.svg`
2. **Splash Screen**: Edit `src/renderer/splash.html`
3. **Installer Graphics**: Edit `resources/installer-*.bmp`

### Configuration

Modify `src/main.ts` to adjust:
- Window dimensions
- API server port
- Feature flags
- Development settings

### Themes

Edit `src/renderer/tailwind.config.js` to change colors.

## Next Steps

After successful build:

1. ✅ Test installer on clean Windows machine
2. ✅ Verify VPN connection works
3. ✅ Test kill switch functionality
4. ✅ Verify data usage tracking
5. ✅ Test server selection
6. ✅ Check auto-start on reboot

## Distribution Checklist

Before distributing:

- [ ] Test on multiple Windows versions (10, 11)
- [ ] Verify all VPN features work
- [ ] Test with different network configurations
- [ ] Check data privacy compliance
- [ ] Test uninstallation
- [ ] Verify updates work (if using electron-updater)

## Support

For detailed information:
- Main README: `README.md`
- App README: `app/README.md`
- Post-build guide: `app/POST_BUILD_INSTRUCTIONS.md`

## License

Personal use only. Don't redistribute.