# caelis installation script for Windows.
# GitHub: https://github.com/caelis-labs/caelis

$ErrorActionPreference = "Stop"

# PS 5.1 defaults to TLS 1.0; the release endpoint requires TLS 1.2.
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

# PS 5.1's Invoke-WebRequest progress bar is extremely slow; disable it.
$ProgressPreference = 'SilentlyContinue'

if ($args.Count -gt 0 -or $env:CAELIS_VERSION) {
    Write-Warning "Version arguments and CAELIS_VERSION are ignored; installing the latest release."
}

# Configuration
$DefaultInstallDir = "$env:LOCALAPPDATA\Programs\caelis\bin"
$InstallDir = $env:CAELIS_INSTALL_DIR
if (-not $InstallDir) {
    $InstallDir = $DefaultInstallDir
}
$ReleasesBaseUrl = $env:CAELIS_RELEASES_BASE_URL
if (-not $ReleasesBaseUrl) {
    $ReleasesBaseUrl = "https://releases.caelis.dev"
}
$ReleasesBaseUrl = $ReleasesBaseUrl.TrimEnd('/')

# --- Helpers ---

# Windows PowerShell may inherit incompatible PowerShell 7 modules from the CLI.
function Assert-ArchiveHash([string]$Path, [string]$ExpectedHash) {
    $sha256 = [System.Security.Cryptography.SHA256]::Create()
    $stream = $null
    try {
        $stream = [System.IO.File]::OpenRead($Path)
        $actual = [BitConverter]::ToString($sha256.ComputeHash($stream)).Replace('-', '').ToLowerInvariant()
    } finally {
        if ($stream) { $stream.Dispose() }
        $sha256.Dispose()
    }
    if ($actual -ne $ExpectedHash) {
        throw "Checksum verification failed for $Path. Expected: $ExpectedHash Actual: $actual"
    }
}

function Install-Executable([string]$Source, [string]$Destination) {
    $directory = Split-Path -Parent $Destination
    $name = Split-Path -Leaf $Destination
    $id = [Guid]::NewGuid().ToString('N')
    $staged = Join-Path $directory ".$name.install-$id"
    $backup = Join-Path $directory "$name.old-$id"
    $moved = $false

    # Running windows retain their own backup until they exit. Reclaim only
    # installer-owned backups that Windows allows us to remove.
    $backupPattern = '^' + [regex]::Escape($name) + '\.old(-[0-9a-f]{32})?$'
    Get-ChildItem -LiteralPath $directory -File | Where-Object {
        $_.Name -match $backupPattern
    } | ForEach-Object {
        Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue
    }

    try {
        # Finish copying before changing the installed path, so copy failures
        # leave the previous executable intact.
        Copy-Item -LiteralPath $Source -Destination $staged -ErrorAction Stop
        if (Test-Path -LiteralPath $Destination) {
            Rename-Item -LiteralPath $Destination -NewName (Split-Path -Leaf $backup) -ErrorAction Stop
            $moved = $true
        }
        Rename-Item -LiteralPath $staged -NewName $name -ErrorAction Stop
    } catch {
        if ($moved -and -not (Test-Path -LiteralPath $Destination)) {
            Rename-Item -LiteralPath $backup -NewName $name -ErrorAction Stop
        }
        throw
    } finally {
        if (Test-Path -LiteralPath $staged) {
            Remove-Item -LiteralPath $staged -Force -ErrorAction SilentlyContinue
        }
    }
    if ($moved) {
        Remove-Item -LiteralPath $backup -Force -ErrorAction SilentlyContinue
    }
}

function Download-String([string]$Url) {
    for ($attempt = 1; $attempt -le 4; $attempt++) {
        try {
            $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -UserAgent "caelis-installer"
            return $response.Content
        } catch {
            if ($attempt -eq 4) {
                return $null
            }
            Start-Sleep -Seconds 1
        }
    }
}

function Download-File([string]$Url, [string]$OutFile) {
    for ($attempt = 1; $attempt -le 4; $attempt++) {
        $response = $null
        $stream = $null
        $fileStream = $null
        try {
            # Stream via HttpWebRequest — faster than Invoke-WebRequest on PS 5.1 and supports progress.
            $request = [System.Net.HttpWebRequest]::Create($Url)
            $request.Timeout = 300000  # 5 min
            $request.AutomaticDecompression = [System.Net.DecompressionMethods]::GZip -bor [System.Net.DecompressionMethods]::Deflate
            $request.UserAgent = "caelis-installer"
            $response = $request.GetResponse()
            $totalBytes = $response.ContentLength
            $stream = $response.GetResponseStream()
            $fileStream = [System.IO.File]::Create($OutFile)
            $buffer = New-Object byte[] 65536
            $totalRead = 0
            $lastPercent = -1
            $lastMb = -1

            while (($read = $stream.Read($buffer, 0, $buffer.Length)) -gt 0) {
                $fileStream.Write($buffer, 0, $read)
                $totalRead += $read
                $mb = [math]::Round($totalRead / 1MB, 1)
                if ($totalBytes -gt 0) {
                    $percent = [math]::Min(100, [math]::Floor(($totalRead / $totalBytes) * 100))
                    if ($percent -ne $lastPercent) {
                        $totalMb = [math]::Round($totalBytes / 1MB, 1)
                        Write-Host "`r  Downloading... ${mb} MB / ${totalMb} MB (${percent}%)" -NoNewline
                        $lastPercent = $percent
                    }
                } elseif ($mb -ne $lastMb) {
                    Write-Host "`r  Downloading... ${mb} MB" -NoNewline
                    $lastMb = $mb
                }
            }
            Write-Host ''
            return
        } catch {
            if (Test-Path $OutFile) {
                Remove-Item $OutFile -Force -ErrorAction SilentlyContinue
            }
            if ($attempt -eq 4) {
                throw
            }
            Start-Sleep -Seconds 1
        } finally {
            if ($fileStream) { $fileStream.Close() }
            if ($stream) { $stream.Close() }
            if ($response) { $response.Close() }
        }
    }
}

Write-Host "Checking the latest caelis release..."
$CaelisVersion = Download-String "$ReleasesBaseUrl/latest.txt"
if ($CaelisVersion) {
    $CaelisVersion = $CaelisVersion.Trim()
}
if (-not $CaelisVersion -or $CaelisVersion -notmatch '^v\d+\.\d+\.\d+(-[^/\s]+)?$') {
    Write-Error "Could not determine the latest caelis release."
    exit 1
}
$VersionNum = $CaelisVersion.Substring(1)

# Detect Arch
$ArchRaw = $env:PROCESSOR_ARCHITECTURE
$Arch = "amd64"
if ($env:PROCESSOR_ARCHITEW6432 -eq "ARM64" -or $ArchRaw -eq "ARM64") {
    $Arch = "arm64"
} elseif ($env:PROCESSOR_ARCHITEW6432 -eq "AMD64" -or $ArchRaw -eq "AMD64") {
    $Arch = "amd64"
}

Write-Host "Installing caelis $CaelisVersion for windows_$Arch..."

# Setup temporary directory
$TempDir = Join-Path $env:TEMP "caelis-install"
if (-not (Test-Path $TempDir)) {
    New-Item -ItemType Directory -Path $TempDir -Force | Out-Null
}

$TarballName = "caelis_${VersionNum}_windows_${Arch}.tar.gz"
$DownloadUrl = "$ReleasesBaseUrl/releases/${CaelisVersion}/${TarballName}"
$ChecksumsUrl = "$ReleasesBaseUrl/releases/${CaelisVersion}/checksums.txt"

$TarballPath = Join-Path $TempDir $TarballName
$ChecksumsPath = Join-Path $TempDir "checksums.txt"

# Download archive and checksums
try {
    Write-Host "Downloading $TarballName..."
    Download-File $DownloadUrl $TarballPath
    Download-File $ChecksumsUrl $ChecksumsPath
} catch {
    # Cleanup on failure
    if (Test-Path $TarballPath) { Remove-Item $TarballPath -Force }
    if (Test-Path $ChecksumsPath) { Remove-Item $ChecksumsPath -Force }
    Write-Error "Failed to download caelis $CaelisVersion for windows_$Arch."
    exit 1
}

# Verify SHA256 checksum
try {
    $ChecksumsContent = Get-Content $ChecksumsPath
    $ExpectedLine = $ChecksumsContent | Where-Object { $_ -like "*$TarballName" }
    if (-not $ExpectedLine) {
        Write-Error "Checksum for $TarballName not found in checksums.txt"
        exit 1
    }
    $ExpectedHash = ($ExpectedLine -split "\s+")[0].ToLower()
    Assert-ArchiveHash $TarballPath $ExpectedHash
    Write-Host "Checksum verification passed."
} catch {
    Write-Error "Error verifying file checksum: $_"
    exit 1
}

# Create installation directory
if (-not (Test-Path $InstallDir)) {
    New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
}

# Extract executable to temporary directory first, then copy safely
$TarCommand = Get-Command "tar.exe" -ErrorAction SilentlyContinue
if ($TarCommand) {
    Write-Host "Extracting caelis..."
    try {
        # Extract files to TempDir
        tar.exe -xf $TarballPath -C $TempDir
    } catch {
        Write-Error "Extraction failed using tar.exe: $_"
        exit 1
    }
} else {
    Write-Error "tar.exe is not available on this system (Windows 10 17063+ has it built-in)."
    Write-Error "Please install caelis via npm: npm i -g @caelis/caelis"
    exit 1
}

# Ensure we locate caelis.exe from TempDir
$ExtractedExe = Join-Path $TempDir "caelis.exe"
if (-not (Test-Path $ExtractedExe)) {
    $FoundExe = Get-ChildItem -Path $TempDir -Filter "caelis.exe" -Recurse | Select-Object -First 1
    if ($FoundExe) {
        $ExtractedExe = $FoundExe.FullName
    } else {
        Write-Error "Could not find caelis.exe after extraction."
        exit 1
    }
}

# Install executable (locked-file safe)
$dest = Join-Path $InstallDir "caelis.exe"
try {
    Install-Executable $ExtractedExe $dest
} catch {
    Write-Error "Failed to install caelis.exe: $_"
    exit 1
}

# Cleanup temporary files
try {
    Remove-Item -Path $TempDir -Recurse -Force -ErrorAction SilentlyContinue
} catch {}

Write-Host "caelis has been installed successfully!" -ForegroundColor Green

# Check and update User PATH
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$PathList = if ($userPath) { $userPath -split ";" } else { @() }
$IsInPath = $false
foreach ($P in $PathList) {
    if ($P.TrimEnd('\') -eq $InstallDir.TrimEnd('\')) {
        $IsInPath = $true
        break
    }
}

if (-not $IsInPath) {
    $newPath = (@($InstallDir) + $PathList) -join ';'
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
    Write-Host "  Added $InstallDir to your User PATH." -ForegroundColor DarkGray
    
    # Update current session so caelis works immediately.
    if ($env:Path -notlike "*$InstallDir*") {
        $env:Path = "$InstallDir;$env:Path"
    }
}

# Verify run
Write-Host "`nVerifying installation:"
$FinalExePath = Join-Path $InstallDir "caelis.exe"
if (Test-Path $FinalExePath) {
    Write-Host "caelis.exe is installed."
    Write-Host "Installed version: $CaelisVersion"
    Write-Host "Run 'caelis --help' to get started."
} else {
    Write-Error "Installation verification failed: caelis.exe not found at $FinalExePath"
    exit 1
}
