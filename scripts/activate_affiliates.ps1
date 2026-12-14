param(
    [string]$TiimeUrl = "",
    [string]$IndyUrl = "",
    [string]$QontoUrl = "",
    [string]$ShineUrl = "",
    [string]$PennylaneUrl = "",
    [string]$AbbyUrl = "",
    [string]$AxonautUrl = "",
    [string]$FreebeUrl = "",
    [string[]]$AddAllowedHost = @(),
    [switch]$Push
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$affPath = Join-Path $root "config\affiliates.json"
$cfg = Get-Content $affPath -Raw -Encoding UTF8 | ConvertFrom-Json

# Optional verified host allowlist extension (format: "partner:hostname" or plain "hostname" applied to updated partners)
$extraHostsByPartner = @{}
$globalExtraHosts = @()
foreach ($entry in $AddAllowedHost) {
    $clean = $entry.Trim().ToLowerInvariant()
    if (-not $clean) { continue }
    if ($clean -match '^([a-z0-9_-]+):([a-z0-9.-]+\.[a-z]{2,})$') {
        $pKey = $Matches[1]
        $hVal = $Matches[2]
        if (-not $extraHostsByPartner.ContainsKey($pKey)) { $extraHostsByPartner[$pKey] = @() }
        $extraHostsByPartner[$pKey] += $hVal
    } elseif ($clean -match '^[a-z0-9.-]+\.[a-z]{2,}$') {
        $globalExtraHosts += $clean
    } else {
        throw "Invalid -AddAllowedHost value '$entry'. Expected 'hostname' or 'partner:hostname'."
    }
}

function Set-PartnerTracking([string]$key, [string]$url) {
    $trimmed = $url.Trim()
    if ($trimmed.Length -eq 0) {
        return
    }
    if (-not ($trimmed -match '^https://')) {
        throw "Invalid URL for ${key}: must start with https:// (got: $trimmed)"
    }
    $partner = $cfg.partners.$key
    if ($null -eq $partner) {
        throw "Unknown partner key: $key"
    }

    $allowedList = [System.Collections.Generic.List[string]]::new()
    foreach ($h in $partner.allowed_hosts) { $allowedList.Add([string]$h) }
    $candidates = @($globalExtraHosts) + @(if ($extraHostsByPartner.ContainsKey($key)) { $extraHostsByPartner[$key] } else { @() })
    foreach ($newHost in $candidates) {
        if (-not ($allowedList | Where-Object { $_.ToLowerInvariant() -eq $newHost })) {
            $allowedList.Add($newHost)
            Write-Host "[ALLOWHOST] $key += $newHost" -ForegroundColor Cyan
        }
    }
    $partner.allowed_hosts = @($allowedList)

    $uri = [System.Uri]$trimmed
    $hostName = $uri.Host.ToLowerInvariant()
    $allowed = @($partner.allowed_hosts | ForEach-Object { $_.ToLowerInvariant() })
    $isAllowed = $false
    foreach ($h in $allowed) {
        if ($hostName -eq $h -or $hostName.EndsWith(".$h")) { $isAllowed = $true; break }
    }
    if (-not $isAllowed) {
        Write-Warning "Host '$hostName' is not in allowed_hosts for $key ($($allowed -join ', ')). Pass -AddAllowedHost `"${key}:${hostName}`" if verified official."
        throw "Blocked unverified affiliate host '$hostName' for $key"
    }
    $partner.tracking_url = $trimmed
    $partner.active_affiliate = $true
    $partner.program_status = "active"
    Write-Host "[ACTIVE]   $key -> $trimmed (rel=sponsored enabled)" -ForegroundColor Green
}

Set-PartnerTracking "tiime"     $TiimeUrl
Set-PartnerTracking "indy"      $IndyUrl
Set-PartnerTracking "qonto"     $QontoUrl
Set-PartnerTracking "shine"     $ShineUrl
Set-PartnerTracking "pennylane" $PennylaneUrl
Set-PartnerTracking "abby"      $AbbyUrl
Set-PartnerTracking "axonaut"   $AxonautUrl
Set-PartnerTracking "freebe"    $FreebeUrl

Write-Host "`n--- Current partner states ---" -ForegroundColor Cyan
foreach ($prop in $cfg.partners.PSObject.Properties) {
    $p = $prop.Value
    $state = if ($p.active_affiliate) { "ACTIVE (sponsored)" } else { "DIRECT (non-affiliated)" }
    Write-Host ("  {0,-10} : {1}" -f $prop.Name, $state)
}

$jsonOut = ($cfg | ConvertTo-Json -Depth 10) + "`n"
[System.IO.File]::WriteAllText($affPath, $jsonOut, [System.Text.UTF8Encoding]::new($false))

Set-Location $root
Write-Host "`nRunning npm run verify (build + full test suite + 1,536 combo audit)..." -ForegroundColor Cyan
npm run verify
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($Push) {
    git add config/affiliates.json
    git commit -m "chore(affiliates): activate verified partner tracking links"
    git push origin main
    Write-Host "[DEPLOYED] Pushed to origin/main -> Cloudflare Pages auto-rebuild triggered!" -ForegroundColor Green
} else {
    Write-Host "`n[DRY-RUN OK] Re-run with -Push to commit and deploy to Cloudflare Pages." -ForegroundColor Yellow
}
