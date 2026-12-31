@echo off
rem Zeigt die Seite lokal an: starten.bat [Port]
cd /d "%~dp0"
set P=%1
if "%P%"=="" set P=8000
echo TASTATOUR laeuft auf http://localhost:%P% (Beenden mit Strg+C)
py -3 -m http.server %P% --bind 127.0.0.1
