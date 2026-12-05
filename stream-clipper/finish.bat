@echo off
REM After pasting Claude's reply into claude_reply.txt: imports it and renders the clips.
cd /d "%~dp0"
call .venv\Scripts\activate

set "LAST="
for /f "delims=" %%d in ('dir /b /ad /o-d output ^| findstr /v /b "_"') do if not defined LAST set "LAST=%%d"
if "%LAST%"=="" (
  echo No VOD folder found in output. Run clip.bat first.
  pause
  exit /b
)
echo Using output\%LAST%
python -m clipper import "output\%LAST%" -c config.yaml
if errorlevel 1 ( pause & exit /b )
echo.
echo Check output\%LAST%\highlights.csv now if you want to remove clips or change times.
pause
python -m clipper render "output\%LAST%" -c config.yaml
start "" "output\%LAST%"
pause
