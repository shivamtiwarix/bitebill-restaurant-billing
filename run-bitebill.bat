@echo off
setlocal
title BiteBill Restaurant Billing

cd /d "%~dp0"

set "PORT=9022"
set "URL=http://localhost:%PORT%/"
set "NODE="
for /f "delims=" %%I in ('where node 2^>nul') do if not defined NODE set "NODE=%%I"

if not defined NODE (
  set "NODE=C:\Users\st909\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
)

"%NODE%" --version >nul 2>nul
if errorlevel 1 (
  set "NODE=C:\Users\st909\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
)

if not exist "%NODE%" (
  echo Node.js was not found.
  echo Install Node.js, or run this from the same machine where the project was created.
  pause
  exit /b 1
)

if not exist "frontend\dist\index.html" (
  echo Preparing BiteBill for first run...
  pushd frontend
  "%NODE%" node_modules\vite\bin\vite.js build
  if errorlevel 1 (
    popd
    echo.
    echo Build failed. Please check the messages above.
    pause
    exit /b 1
  )
  popd
)

set "SERVER_FILE=%TEMP%\bitebill-static-server-%PORT%.js"

> "%SERVER_FILE%" echo const http = require('http');
>> "%SERVER_FILE%" echo const fs = require('fs');
>> "%SERVER_FILE%" echo const path = require('path');
>> "%SERVER_FILE%" echo const root = path.resolve(__dirname, 'BiteBillDist');
>> "%SERVER_FILE%" echo const realRoot = path.resolve(process.argv[2]);
>> "%SERVER_FILE%" echo const port = Number(process.argv[3] ^|^| 9021);
>> "%SERVER_FILE%" echo const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.webp':'image/webp'};
>> "%SERVER_FILE%" echo const server = http.createServer((req, res) =^> {
>> "%SERVER_FILE%" echo   const url = new URL(req.url, 'http://localhost:' + port);
>> "%SERVER_FILE%" echo   let pathname = decodeURIComponent(url.pathname);
>> "%SERVER_FILE%" echo   let file = pathname === '/' ^|^| !path.extname(pathname) ? path.join(realRoot, 'index.html') : path.resolve(realRoot, '.' + pathname);
>> "%SERVER_FILE%" echo   if (!file.toLowerCase().startsWith(realRoot.toLowerCase())) { res.writeHead(403); res.end('Forbidden'); return; }
>> "%SERVER_FILE%" echo   fs.readFile(file, (err, data) =^> {
>> "%SERVER_FILE%" echo     if (err) {
>> "%SERVER_FILE%" echo       fs.readFile(path.join(realRoot, 'index.html'), (fallbackErr, fallbackData) =^> {
>> "%SERVER_FILE%" echo         if (fallbackErr) { res.writeHead(404); res.end('Not found'); return; }
>> "%SERVER_FILE%" echo         res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
>> "%SERVER_FILE%" echo         res.end(fallbackData);
>> "%SERVER_FILE%" echo       });
>> "%SERVER_FILE%" echo       return;
>> "%SERVER_FILE%" echo     }
>> "%SERVER_FILE%" echo     res.writeHead(200, {'Content-Type': types[path.extname(file).toLowerCase()] ^|^| 'application/octet-stream'});
>> "%SERVER_FILE%" echo     res.end(data);
>> "%SERVER_FILE%" echo   });
>> "%SERVER_FILE%" echo });
>> "%SERVER_FILE%" echo server.on('error', (err) =^> {
>> "%SERVER_FILE%" echo   if (err.code === 'EADDRINUSE') {
>> "%SERVER_FILE%" echo     console.log('BiteBill is already running at http://localhost:' + port + '/');
>> "%SERVER_FILE%" echo     return;
>> "%SERVER_FILE%" echo   }
>> "%SERVER_FILE%" echo   console.error(err.message);
>> "%SERVER_FILE%" echo   process.exit(1);
>> "%SERVER_FILE%" echo });
>> "%SERVER_FILE%" echo server.listen(port, '127.0.0.1', () =^> console.log('BiteBill is running at http://localhost:' + port + '/'));

echo.
echo Starting BiteBill Restaurant Billing...
echo Open this link if it does not open automatically:
echo %URL%
echo.

start "" "%URL%"
"%NODE%" "%SERVER_FILE%" "%CD%\frontend\dist" "%PORT%"

echo.
echo BiteBill stopped.
pause
