@echo off
setlocal EnableExtensions
title Cai dat Ganh Qua Deo HD
set "SRC=%~dp0."
set "DST=%LOCALAPPDATA%\GanhQuaDeoHD"
set "ZIP=%TEMP%\ganh-qua-deo-electron-45.8.2.zip"
set "URL=https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-x64.zip"
set "SHA=995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3"
echo.
echo   GANH QUA DEO HD - CAI DAT
echo   Game se nam o: %DST%
echo.
if not exist "%SRC%\assets\tex\g0_c.jpg" goto chuagiainen
if not exist "%SRC%\vendor\three.module.js" goto chuagiainen

echo [1/4] Tai khung chay ung dung Electron, khoang 160 MB...
call :kiemtra
if not errorlevel 1 goto daco
"%SystemRoot%\System32\curl.exe" -L --fail --retry 3 -o "%ZIP%" "%URL%"
if errorlevel 1 goto loitai
call :kiemtra
if errorlevel 1 goto loitep
:daco

echo [2/4] Giai nen...
if not exist "%DST%" mkdir "%DST%"
"%SystemRoot%\System32\tar.exe" -xf "%ZIP%" -C "%DST%"
if errorlevel 1 goto loichep
if exist "%DST%\GanhQuaDeoHD.exe" del /q "%DST%\GanhQuaDeoHD.exe"
if exist "%DST%\GanhQuaDeoHD.exe" goto dangmo
ren "%DST%\electron.exe" GanhQuaDeoHD.exe
if errorlevel 1 goto loichep
if exist "%DST%\resources\default_app.asar" del /q "%DST%\resources\default_app.asar"

echo [3/4] Chep noi dung game...
set "APP=%DST%\resources\app"
if not exist "%APP%\app" mkdir "%APP%\app"
copy /y "%SRC%\desktop\main.js" "%APP%\main.js" >nul
copy /y "%SRC%\desktop\preload.js" "%APP%\preload.js" >nul
copy /y "%SRC%\desktop\package.json" "%APP%\package.json" >nul
copy /y "%SRC%\desktop\icon.ico" "%DST%\icon.ico" >nul
copy /y "%SRC%\desktop\icon.png" "%APP%\app\icon.png" >nul
copy /y "%SRC%\index.html" "%APP%\app\index.html" >nul
copy /y "%SRC%\CREDITS.md" "%APP%\app\CREDITS.md" >nul
if not exist "%APP%\main.js" goto loichep
if not exist "%APP%\preload.js" goto loichep
if not exist "%APP%\package.json" goto loichep
if not exist "%APP%\app\index.html" goto loichep
xcopy "%SRC%\js" "%APP%\app\js\" /e /i /y /q >nul
if errorlevel 1 goto loichep
xcopy "%SRC%\css" "%APP%\app\css\" /e /i /y /q >nul
if errorlevel 1 goto loichep
xcopy "%SRC%\vendor" "%APP%\app\vendor\" /e /i /y /q >nul
if errorlevel 1 goto loichep
xcopy "%SRC%\assets" "%APP%\app\assets\" /e /i /y /q >nul
if errorlevel 1 goto loichep

echo [4/4] Tao bieu tuong tren Desktop...
powershell.exe -NoProfile -Command "$w=New-Object -ComObject WScript.Shell; foreach($d in [Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs')){$s=$w.CreateShortcut((Join-Path $d 'Ganh Qua Deo HD.lnk'));$s.TargetPath=(Join-Path $env:DST 'GanhQuaDeoHD.exe');$s.WorkingDirectory=$env:DST;$s.IconLocation=(Join-Path $env:DST 'icon.ico');$s.Save()}"
del /q "%ZIP%" 2>nul
echo.
echo   XONG! Mo game bang bieu tuong "Ganh Qua Deo HD" tren Desktop.
echo   Neu khong thay bieu tuong, mo tep: %DST%\GanhQuaDeoHD.exe
echo   Muon go: xoa bieu tuong do va thu muc %DST%
echo.
if not defined GQD_TEST start "" "%DST%\GanhQuaDeoHD.exe"
if not defined GQD_TEST pause
exit /b 0

:kiemtra
if not exist "%ZIP%" exit /b 1
"%SystemRoot%\System32\certutil.exe" -hashfile "%ZIP%" SHA256 | "%SystemRoot%\System32\findstr.exe" /i /c:"%SHA%" >nul
exit /b %errorlevel%

:chuagiainen
echo   LOI: Ban dang mo tep ngay trong file ZIP.
echo   Hay bam chuot phai vao file ZIP, chon Extract All (Giai nen tat ca),
echo   roi mo lai tep nay trong thu muc vua giai nen.
goto hong
:loitai
echo   LOI: Khong tai duoc Electron. Kiem tra mang roi chay lai tep nay.
goto hong
:loitep
echo   LOI: Tep Electron tai ve bi hong. Chay lai tep nay de tai lai.
del /q "%ZIP%" 2>nul
goto hong
:dangmo
echo   LOI: Game dang mo. Dong game lai roi chay lai tep nay.
goto hong
:loichep
echo   LOI: Khong chep duoc tep. Kiem tra o dia con trong khoang 1 GB.
:hong
echo.
if not defined GQD_TEST pause
exit /b 1
