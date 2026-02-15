# Script PowerShell pentru a menține PC-ul treaz și browser-ul activ
# Rulează acest script înainte de a porni botul

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  KEEP PC AWAKE - Trading Bot Helper" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Acest script va:" -ForegroundColor Green
Write-Host "  ✓ Preveni sleep mode-ul PC-ului" -ForegroundColor Green
Write-Host "  ✓ Menține ecranul pornit" -ForegroundColor Green
Write-Host "  ✓ Simulează activitate pentru browser" -ForegroundColor Green
Write-Host ""
Write-Host "Pentru a opri: Apasă Ctrl+C" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Adaugă .NET class pentru a preveni sleep
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

public class KeepAwake
{
    [DllImport("kernel32.dll", CharSet = CharSet.Auto, SetLastError = true)]
    public static extern uint SetThreadExecutionState(uint esFlags);
    
    public const uint ES_CONTINUOUS = 0x80000000;
    public const uint ES_SYSTEM_REQUIRED = 0x00000001;
    public const uint ES_DISPLAY_REQUIRED = 0x00000002;
    
    public static void PreventSleep()
    {
        SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED);
    }
    
    public static void AllowSleep()
    {
        SetThreadExecutionState(ES_CONTINUOUS);
    }
}
'@

# Activează "keep awake"
[KeepAwake]::PreventSleep()
Write-Host "[$(Get-Date -Format 'HH:mm:ss')] ✅ Sleep mode DISABLED" -ForegroundColor Green

# Funcție pentru a simula mișcare mouse (previne idle)
Add-Type -AssemblyName System.Windows.Forms

$counter = 0
$startTime = Get-Date

try {
    while ($true) {
        $counter++
        $elapsed = (Get-Date) - $startTime
        $hours = [Math]::Floor($elapsed.TotalHours)
        $minutes = $elapsed.Minutes
        
        # Afișează status
        Write-Host "`r[$(Get-Date -Format 'HH:mm:ss')] 🟢 ACTIV - Runtime: ${hours}h ${minutes}m - Heartbeats: $counter" -NoNewline -ForegroundColor Green
        
        # Simulează mișcare mouse minimă (doar 1 pixel, nu deranjează)
        $pos = [System.Windows.Forms.Cursor]::Position
        [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point(($pos.X + 1), $pos.Y)
        Start-Sleep -Milliseconds 100
        [System.Windows.Forms.Cursor]::Position = $pos
        
        # Așteaptă 60 secunde între heartbeats
        Start-Sleep -Seconds 60
    }
}
finally {
    # Cleanup când se oprește scriptul
    [KeepAwake]::AllowSleep()
    Write-Host ""
    Write-Host ""
    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] ⚠️ Script stopped - Sleep mode ENABLED" -ForegroundColor Yellow
}
