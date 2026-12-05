@echo off
REM Make clips: double-click and paste a VOD link, or drag a video file onto this file.
cd /d "%~dp0"
if not exist .venv (
  echo Run setup.bat first.
  pause
  exit /b
)
call .venv\Scripts\activate

set "SRC=%~1"
if "%SRC%"=="" set /p SRC=Paste the VOD link (or a video file path) and press Enter: 
if "%SRC%"=="" exit /b

python -m clipper run "%SRC%" -c config.yaml
echo.
echo When claude_reply.txt is saved, double-click finish.bat
pause
