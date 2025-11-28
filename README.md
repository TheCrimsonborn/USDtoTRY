# Steam USD to TRY Converter

A Firefox extension that automatically converts USD prices to TRY on the Steam store using real-time exchange rates.

## Features
- Fetches current USD/TRY rate from `open.er-api.com`.
- Automatically converts prices on Steam store pages.
- Caches rates to minimize API calls.
- Popup to view current rate and force refresh.

## Installation (Development)
1. Open Firefox and navigate to `about:debugging`.
2. Click **This Firefox**.
3. Click **Load Temporary Add-on...**.
4. Select the `manifest.json` file from this directory.

## Building for Publishing
Run the `build.ps1` script to create a zip file for submission to AMO (addons.mozilla.org).

```powershell
./build.ps1
```

## License
MIT
