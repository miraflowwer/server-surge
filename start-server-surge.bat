@echo off
setlocal
set "SURGE_PY="
cd /d "%~dp0"
set "SURGE_PORT=8765"
set "SURGE_URL=http://127.0.0.1:%SURGE_PORT%/index.html"
py -3 -c "import sys" >nul 2>&1
if not errorlevel 1 set "SURGE_PY=py -3"
if not defined SURGE_PY (
  python -c "import sys; sys.exit(sys.version_info.major != 3)" >nul 2>&1
  if not errorlevel 1 set "SURGE_PY=python"
)
if not defined SURGE_PY (
  python3 -c "import sys; sys.exit(sys.version_info.major != 3)" >nul 2>&1
  if not errorlevel 1 set "SURGE_PY=python3"
)
if not defined SURGE_PY (
  echo Python 3 is required for the launcher. You can also open index.html directly.
  pause
  exit /b 1
)
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing '%SURGE_URL%' -TimeoutSec 1; if ($r.Content.Contains('<title>Server Surge | Presenter</title>')) { exit 0 } } catch {}; exit 1" >nul 2>&1
if errorlevel 1 (
  start "Server Surge Local Server" %SURGE_PY% -m http.server %SURGE_PORT% --bind 127.0.0.1
  powershell -NoProfile -Command "for ($i=0; $i -lt 25; $i++) { try { $r = Invoke-WebRequest -UseBasicParsing '%SURGE_URL%' -TimeoutSec 1; if ($r.Content.Contains('<title>Server Surge | Presenter</title>')) { exit 0 } } catch {}; Start-Sleep -Milliseconds 200 }; exit 1"
  if errorlevel 1 (
    echo Server Surge could not start. Open index.html directly for file mode.
    pause
    exit /b 1
  )
)
start "" "%SURGE_URL%"
