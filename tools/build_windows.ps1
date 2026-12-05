# Builds KnightSchool.exe (Windows 10/11, x64): the same app/www as the APK inside a WebView2 window.
# One self-contained file - no .NET install needed. Progress is stored in %LOCALAPPDATA%\KnightSchool.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
dotnet publish "$root\windows\KnightSchool.csproj" -c Release -o "$root\build\win" -p:DebugType=none -p:GenerateDocumentationFile=false
if ($LASTEXITCODE -ne 0) { throw "dotnet publish failed" }
Copy-Item -Force "$root\build\win\KnightSchool.exe" "$root\KnightSchool.exe"
"Built: $root\KnightSchool.exe  ($([math]::Round((Get-Item "$root\KnightSchool.exe").Length/1MB)) MB)"
