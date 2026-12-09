Write-Host "=== DOMINION SKY PRE-FLIGHT AUDIT ===" -ForegroundColor Cyan

# Check 1: Enforce < 300 KB image ceiling in public/ and src/
$oversized = Get-ChildItem -Path "public", "src" -Recurse -Include *.png,*.jpg,*.jpeg,*.webp -ErrorAction SilentlyContinue | Where-Object { $_.Length -gt 300KB }
if ($oversized) {
    Write-Host "[FAIL] Images exceeding 300 KB found:" -ForegroundColor Red
    $oversized | ForEach-Object { Write-Host " - $($_.FullName) ($([math]::Round($_.Length/1KB, 1)) KB)" }
    exit 1
} else {
    Write-Host "[PASS] All images are under 300 KB." -ForegroundColor Green
}

# Check 2: Scan for accidental Supabase service keys or .env leaks
$leaks = Select-String -Path "src\**\*", "public\**\*" -Pattern "service_role|SUPABASE_SERVICE_ROLE_KEY|GEMINI_API_KEY" -ErrorAction SilentlyContinue
if ($leaks) {
    Write-Host "[FAIL] Potential secret key found in client files!" -ForegroundColor Red
    exit 1
} else {
    Write-Host "[PASS] Zero client-side secret leaks detected." -ForegroundColor Green
}

# Check 3: TypeScript & Vite production build
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] Production build failed." -ForegroundColor Red
    exit 1
}
Write-Host "[PASS] Build verified and ready for Founder review." -ForegroundColor Green
