$version = (Get-Content manifest.json | ConvertFrom-Json).version
$zipName = "steam-usd-try-v$version.zip"

if (Test-Path $zipName) {
    Remove-Item $zipName
}

$files = @(
    "manifest.json",
    "background.js",
    "content.js",
    "popup.html",
    "popup.js",
    "LICENSE",
    "README.md"
)

# Add icons if they exist
if (Test-Path "icons") {
    $files += "icons"
}

Compress-Archive -Path $files -DestinationPath $zipName

Write-Host "Created $zipName"
