param(
    [Parameter(Mandatory = $true)]
    [string]$Domain,
    [switch]$Push
)

$ErrorActionPreference = "Stop"
$cleanDomain = $Domain.Trim().ToLowerInvariant() -replace '^https?://', '' -replace '/+$', ''
if ($cleanDomain -notmatch '^[a-z0-9.-]+\.[a-z]{2,}$') {
    throw "Invalid domain: '$Domain'"
}
$newUrl = "https://$cleanDomain"
$root = Split-Path -Parent $PSScriptRoot

$replacements = @(
    @{ Path = (Join-Path $root "astro.config.mjs"); Pattern = 'site:\s*"https://[^"]+"'; Replacement = "site: `"$newUrl`"" },
    @{ Path = (Join-Path $root "src\config\site.ts"); Pattern = 'url:\s*"https://[^"]+"'; Replacement = "url: `"$newUrl`"" },
    @{ Path = (Join-Path $root "public\robots.txt"); Pattern = 'Sitemap:\s*https://[^\s]+/sitemap\.xml'; Replacement = "Sitemap: $newUrl/sitemap.xml" }
)

foreach ($r in $replacements) {
    $content = Get-Content $r.Path -Raw -Encoding UTF8
    $updated = [regex]::Replace($content, $r.Pattern, $r.Replacement)
    if ($content -eq $updated) {
        Write-Host "[UNCHANGED] $($r.Path) (already $newUrl)" -ForegroundColor DarkGray
    } else {
        [System.IO.File]::WriteAllText($r.Path, $updated, [System.Text.UTF8Encoding]::new($false))
        Write-Host "[UPDATED]   $($r.Path) -> $newUrl" -ForegroundColor Green
    }
}

Set-Location $root
npm run verify
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($Push) {
    git add astro.config.mjs src/config/site.ts public/robots.txt
    git commit -m "chore(domain): configure canonical URL $newUrl"
    git push origin main
    Write-Host "[DEPLOYED] Canonical domain updated to $newUrl and pushed!" -ForegroundColor Green
} else {
    Write-Host "`n[OK] Verified locally for $newUrl. Re-run with -Push to deploy." -ForegroundColor Yellow
}
