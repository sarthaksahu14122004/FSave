# PowerShell Script to register FSAVE daily background update task
param(
    [string]$Time = "02:00",
    [string]$TaskName = "FSAVE_Cricket_Data_Sync"
)

$Action = New-ScheduledTaskAction -Execute "d:\crick\python\python.exe" -Argument "d:\crick\scripts\auto_update_pipeline.py" -WorkingDirectory "d:\crick"
$Trigger = New-ScheduledTaskTrigger -Daily -At $Time
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable

try {
    Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Description "Automatically ingests latest T20 cricket matches, computes Bayesian situations, and updates FSAVE valuations." -Force
    Write-Host "✔ Successfully registered Windows Scheduled Task: $TaskName to run daily at $Time!" -ForegroundColor Green
} catch {
    Write-Host "Warning: Standard task registration required elevation. Alternative: Run Run_Auto_Update.bat or use in-app scheduler." -ForegroundColor Yellow
}
