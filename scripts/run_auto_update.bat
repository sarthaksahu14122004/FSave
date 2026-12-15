@echo off
echo ========================================================
echo   FSAVE - Automated Cricket Data & Valuation Pipeline
echo ========================================================
echo Starting background data refresh and valuation sync...
"d:\crick\python\python.exe" "d:\crick\scripts\auto_update_pipeline.py"
echo Update complete.
pause
