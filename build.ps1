$version = (Get-Content manifest.json | ConvertFrom-Json).version
$zipName = "steam-usd-try-v$version.zip"

if (Test-Path $zipName) {
    Remove-Item $zipName
}

# Use tar to create the archive with forward slashes
# -a: auto-detect format (zip)
# -c: create
# -f: filename
tar -a -c -f $zipName manifest.json background.js content.js popup.html popup.js LICENSE README.md icons

Write-Host "Created $zipName using tar"
