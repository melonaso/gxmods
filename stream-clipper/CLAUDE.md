# stream-clipper: instructions for Claude Code

This folder is a tool that turns stream VODs into short vertical clips and a YouTube compilation.
The user is not technical: run the commands for them and explain results in plain words.
They use a Claude Pro subscription: never use `--api`. You (Claude Code) pick the highlights yourself.

When the user asks to clip a VOD (a link or a video file):

1. If `.venv` does not exist, run `setup.bat` steps: `python -m venv .venv`, then
   `.venv\Scripts\python -m pip install -r requirements.txt`. Check `ffmpeg -version` works
   (if not: `winget install -e --id Gyan.FFmpeg`, then a new terminal). Copy `config.example.yaml`
   to `config.yaml` if missing.
2. Run: `.venv\Scripts\python -m clipper run "<link or file>" -c config.yaml`
   (long VODs: transcription can take a long time; let it run).
3. Read `output\<vod>\prompt_for_claude.txt`. Follow its instructions as the video editor and
   write ONLY the requested JSON into `output\<vod>\claude_reply.txt`.
   Use `streamer_notes` from `config.yaml`. Prefer moments with a clear hook and payoff.
   Add 1-3 `effects` per short on the punchline, using only the sound/sticker names the prompt lists.
   For every short also write `voiceover` (opening hook line spoken by the narrator, optional
   second line before the climax), `music` (mood cues that change on the turning point) and
   `cuts` (3-6 zooms/push-ins/shakes; `react` only if the prompt says a facecam is available)
   and `remove` (dead parts to jump-cut out: walking, swimming, menus, waiting).
4. Run: `.venv\Scripts\python -m clipper import "output\<vod>" -c config.yaml`
   If the shorts use the pan layout (`short_layout: pan`, or `style: donut` without a facecam box):
   run `.venv\Scripts\python -m clipper sheets "output\<vod>" -c config.yaml` and look at every
   image in `output\<vod>\sheets\` (a frame every ~1 s, labelled with its VOD time; the white box is
   what the centered camera shows). Where the action (enemy, fight, loot, the menu or thing the
   streamer talks about) is outside the box, write keyframes in the `frame` column of
   `highlights.csv`: `3654.2/left; 3660/center` (left | center | right, or -1..1 for in between).
   Keep the avatar in the window, and don't move more than every ~3 s.
5. Show the user the picked clips (times, titles) and ask if they want to drop or change any.
   Apply changes by editing `output\<vod>\highlights.csv` (times can be `12:34`).
   **Autopilot:** if the request says "autopilot", "sin revisar", "sin preguntar", or it comes from a
   scheduled task, do NOT ask: keep your own picks, go straight to step 6, and list the picks in the
   final summary. Never ask questions or wait for answers in autopilot; if something fails, write what
   failed and what you tried in `output\<vod>\autopilot_report.txt` and finish.
6. Run: `.venv\Scripts\python -m clipper render "output\<vod>" -c config.yaml`
7. Tell the user where the files are: `output\<vod>\shorts\`, `compilation.mp4`,
   `posting_captions.txt`, `compilation_description.txt`.

Tests: `.venv\Scripts\python -m pytest`.
