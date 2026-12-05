# Builds KnightSchool.apk without Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$sdk = "D:\Android\Sdk"
$bt = "$sdk\build-tools\34.0.0"
$jar = "$sdk\platforms\android-34\android.jar"
$and = "$root\android"
$out = "$root\build"
function Invoke-Step($exe, [string[]]$a) { & $exe @a; if ($LASTEXITCODE -ne 0) { throw "$exe failed ($LASTEXITCODE)" } }

if (Test-Path $out) { Remove-Item -Recurse -Force $out }
New-Item -ItemType Directory -Force "$out\classes", "$out\dex", "$out\assets" | Out-Null
Copy-Item -Recurse "$root\app\www" "$out\assets\www"

Invoke-Step "$bt\aapt2.exe" @("compile", "--dir", "$and\res", "-o", "$out\res.zip")
Invoke-Step "$bt\aapt2.exe" @("link", "-o", "$out\base.apk", "-I", $jar, "--manifest", "$and\AndroidManifest.xml", "-A", "$out\assets", "$out\res.zip")

$src = Get-ChildItem -Recurse "$and\src" -Filter *.java | ForEach-Object FullName
Invoke-Step "javac" (@("-source", "8", "-target", "8", "-nowarn", "-Xlint:-options", "-classpath", $jar, "-d", "$out\classes") + $src)
$classes = Get-ChildItem -Recurse "$out\classes" -Filter *.class | ForEach-Object FullName
Invoke-Step "$bt\d8.bat" (@("--release", "--min-api", "24", "--lib", $jar, "--output", "$out\dex") + $classes)

python -I -c "import zipfile,sys; z=zipfile.ZipFile(sys.argv[1],'a'); z.write(sys.argv[2],'classes.dex'); z.close()" "$out\base.apk" "$out\dex\classes.dex"
Invoke-Step "$bt\zipalign.exe" @("-f", "-p", "4", "$out\base.apk", "$out\aligned.apk")

# Personal signing key (created once, kept in android\ - back it up so future updates install over the old app)
$ks = "$and\road2000.keystore"; $kp = "$and\keystore.properties"
if (-not (Test-Path $ks)) {
  $pw = -join ((48..57) + (97..122) | Get-Random -Count 20 | ForEach-Object { [char]$_ })
  Set-Content -Encoding ascii $kp "password=$pw"
  Invoke-Step "keytool" @("-genkeypair", "-keystore", $ks, "-alias", "road2000", "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-storepass", $pw, "-keypass", $pw, "-dname", "CN=Road to 2000")
}
$pw = ((Get-Content $kp) -replace "^password=", "")
Invoke-Step "$bt\apksigner.bat" @("sign", "--ks", $ks, "--ks-key-alias", "road2000", "--ks-pass", "pass:$pw", "--out", "$root\KnightSchool.apk", "$out\aligned.apk")
Invoke-Step "$bt\apksigner.bat" @("verify", "$root\KnightSchool.apk")
"Built: $root\KnightSchool.apk  ($([math]::Round((Get-Item "$root\KnightSchool.apk").Length/1KB)) KB)"
