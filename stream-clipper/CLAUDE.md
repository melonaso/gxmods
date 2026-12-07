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
5. Show the user the picked clips (times, titles) and ask if they want to drop or change any.
   Apply changes by editing `output\<vod>\highlights.csv` (times can be `12:34`).
6. Run: `.venv\Scripts\python -m clipper render "output\<vod>" -c config.yaml`
7. Tell the user where the files are: `output\<vod>\shorts\`, `compilation.mp4`,
   `posting_captions.txt`, `compilation_description.txt`.

Tests: `.venv\Scripts\python -m pytest`.
