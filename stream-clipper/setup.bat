@echo off
REM One-time setup for stream-clipper. Double-click this file.
cd /d "%~dp0"
echo === stream-clipper setup ===

where python >nul 2>nul
if errorlevel 1 (
  echo Python is not installed. Installing it with winget...
  winget install -e --id Python.Python.3.12
  echo Close this window and double-click setup.bat again.
  pause
  exit /b
)

where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo ffmpeg is not installed. Installing it with winget...
  winget install -e --id Gyan.FFmpeg
  echo Close this window and double-click setup.bat again.
  pause
  exit /b
)

if not exist .venv (
  echo Creating the Python environment...
  python -m venv .venv
)
call .venv\Scripts\activate
echo Installing libraries (this takes a few minutes the first time)...
python -m pip install --upgrade pip >nul
pip install -r requirements.txt
if errorlevel 1 (
  echo Something went wrong installing the libraries. Send the text above to Claude.
  pause
  exit /b
)

echo Installing the animated narrator voice (big download, only the first time)...
pip install -r requirements-voice.txt
if errorlevel 1 (
  echo The animated narrator could not be installed; the tool will use the simpler Piper voice.
)

if not exist music\hype (
  echo Downloading the free background music library...
  python tools\get_music.py
)

if not exist config.yaml copy config.example.yaml config.yaml >nul
echo.
echo Setup done. Open config.yaml in Notepad and describe the streamer in streamer_notes.
echo Then use clip.bat to make clips.
pause
