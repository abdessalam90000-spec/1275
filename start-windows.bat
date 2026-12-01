@echo off
title ISTISHARA - Local Server
cd /d "%~dp0"
set "LOG=%~dp0start-log.txt"
echo ===== START %DATE% %TIME% ===== > "%LOG%"

ver | findstr /r /c:"\[version 6\." >nul
if not errorlevel 1 goto OLDWINDOWS

if not exist "server.mjs" goto NOSERVER
if not exist "dist\_worker.js" goto NODIST

set "NODEEXE=%~dp0runtime\node.exe"
if exist "%NODEEXE%" goto GO

set "NODEEXE=node"
where node >nul 2>nul
if errorlevel 1 goto NONODE

:GO
echo.
echo  ==========================================
echo         ISTISHARA  -  LOCAL SERVER
echo  ==========================================
echo.
"%NODEEXE%" --version >> "%LOG%" 2>&1
"%NODEEXE%" --version
echo.
echo  KEEP THIS WINDOW OPEN. Closing it stops the server.
echo  If Windows Firewall asks, click ALLOW ACCESS.
echo.
echo  ------------------------------------------
echo.

"%NODEEXE%" server.mjs
set "RC=%ERRORLEVEL%"
echo EXIT CODE: %RC% >> "%LOG%"

echo.
echo  ------------------------------------------
echo   Server stopped.  Exit code: %RC%
echo  ------------------------------------------
echo.
if not "%RC%"=="0" echo  A red error appeared above. Screenshot it and check start-log.txt
if not "%RC%"=="0" echo.
pause
exit /b 0

:OLDWINDOWS
echo.
echo  [X] This computer runs Windows 7 / 8 / 8.1
echo.
echo      The server needs Node.js 22.5 or newer, and Node.js 14
echo      and newer require Windows 10 or Windows 11.
echo      This package cannot run on this Windows version.
echo.
echo      Use a computer with Windows 10 / 11 or a Mac.
echo.
pause
exit /b 1

:NOSERVER
echo.
echo  [X] server.mjs is missing next to this file.
echo.
echo      You are running this file from INSIDE the ZIP archive.
echo      Windows only PREVIEWS zip contents, nothing is unpacked.
echo.
echo      HOW TO FIX:
echo        1. Close this window
echo        2. Right-click the ZIP file
echo        3. Choose "Extract All..."  then click Extract
echo        4. Open the NEW folder that was created
echo        5. Run start-windows.bat from inside that folder
echo.
pause
exit /b 1

:NODIST
echo.
echo  [X] The folder "dist" is missing or incomplete.
echo      Extract the ZIP again with "Extract All...".
echo.
pause
exit /b 1

:NONODE
echo.
echo  [X] Node.js runtime not found.
echo.
echo      Expected: runtime\node.exe next to this file.
echo.
echo      Either the ZIP was not fully extracted, or antivirus
echo      deleted node.exe (a known false positive).
echo.
echo      Extract again with "Extract All...", and when your
echo      antivirus warns about node.exe choose Allow / Keep.
echo.
pause
exit /b 1
