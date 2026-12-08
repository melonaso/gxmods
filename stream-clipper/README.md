# stream-clipper

Turns a stream VOD (Twitch, YouTube, Kick, or a video file) into:

- **Vertical shorts** (1080x1920) for TikTok, Reels and YouTube Shorts, with animated word-by-word captions and a hook line at the top
- **A YouTube compilation** (1920x1080), with a ready-to-paste chapter list
- **Posting text**: a title, caption and hashtags for every clip

It works with your **Claude Pro subscription**. You don't need an API key, and you don't need GitHub.

How it works:

1. The tool downloads the VOD and turns the speech into text, on your PC, for free.
2. It finds the loud or "hype" moments.
3. It writes a file called `prompt_for_claude.txt`. You paste it into claude.ai, and Claude picks the best clips.
4. You paste Claude's answer back. The tool cuts the clips, adds the captions and makes the videos.

---

## 1. Install (one time)

1. Unzip `stream-clipper.zip` somewhere easy, for example `Documents\stream-clipper`.
2. Double-click **`setup.bat`**.
   - If Python or ffmpeg is missing, it installs them for you. Close the window and double-click `setup.bat` again.
   - The first run downloads libraries, which takes a few minutes.
3. Open **`config.yaml`** with Notepad and fill in `streamer_notes`. Describe the streamer: their language, the games they play, running jokes, catchphrases. This makes Claude's picks much better.

The first time you clip something, the tool also downloads the speech-to-text model (about 500 MB, one time only).

## 2. Make clips (every stream)

1. Double-click **`clip.bat`** and paste the VOD link (or drag a video file onto `clip.bat`).
   It downloads the video and transcribes it. A 3-hour VOD can take a while on a normal PC, so let it run.
2. When it finishes, it shows you two files inside `output\<vod>\`:
   - Open **`prompt_for_claude.txt`**, select all (Ctrl+A), copy (Ctrl+C).
   - Go to **claude.ai**, start a new chat, paste it and send.
   - Click the copy button under Claude's answer and paste it into **`claude_reply.txt`**. Save the file.
3. Double-click **`finish.bat`**.
   - It reads Claude's picks and lets you check `highlights.csv` (opens in Excel). Delete the rows you don't want, or change the times (`12:34` format works).
   - Press a key and it renders everything, then opens the folder.

### What you get in `output\<vod>\`

| File | What it is |
|---|---|
| `shorts\01_*.mp4` | vertical clips, ready to upload |
| `compilation.mp4` | horizontal highlight video for YouTube |
| `compilation_description.txt` | YouTube description with chapters |
| `posting_captions.txt` | title, caption and hashtags for each short |

## Even easier: Claude Code (included with Pro)

If you have Claude Code installed on your PC, open this folder in it and say:

> Clip this VOD: https://www.twitch.tv/videos/123456789

Claude Code runs all the steps itself, picks the clips (no copy-paste needed), and asks you before rendering. The instructions it follows are in `CLAUDE.md`.

---

## Settings (`config.yaml`)

| Setting | What it does |
|---|---|
| `streamer_notes` | Describe the streamer; Claude uses it to pick better moments |
| `max_shorts` | How many shorts per VOD (default 8) |
| `min_clip_seconds` / `max_clip_seconds` | Length of each short (default 15–60 s) |
| `short_layout` | `blur` (full frame plus blurred background, works for any stream), `crop` (center crop), `split` (facecam on top, game below; set the `facecam` / `gameplay` boxes in source pixels), `bubble` (facecam in a circle), `pan` (a wide window of the game that looks left / center / right where the action is) |
| `whisper_model` | Speech-to-text quality: `base` is fast, `small` is good, `medium` is better but needs a strong PC |
| `language` | `null` detects the language automatically, or set `es` / `en` |
| `captions` | Font, size, words per line, highlight colour |

Vertical videos (like phone recordings) are kept as they are and only resized.

## Dr. Donut style (`style: donut`)

Put `style: donut` in `config.yaml` (and your name in `watermark:`) to get the look of popular
streamer clip channels:

- facecam on top, game below, split 50/50 (needs the `facecam` and `gameplay` boxes), or
  `short_layout: bubble` for the facecam in a circle over full-screen gameplay;
- no facecam box: the **pan** layout (below), a wide game window instead of a tight crop;
- big glowing captions in the middle, a new colour for each phrase;
- brighter, more saturated colours;
- Claude adds 1-3 effects per short on the punchline: a sound (`sfx\` folder), a sticker
  (`stickers\` folder) and/or a narrator text like *THEY WERE SO HAPPY*.
  You can see and change them in the `effects` column of `highlights.csv`
  (format `time/sound/sticker/text`, several separated by `;`).

## Pan layout: see the game, not just the avatar (`short_layout: pan`)

A plain vertical crop of a shooter (Fortnite, Valorant...) only shows the streamer's character.
The pan layout shows a wide window of the game (square by default: more than half the width of
the stream) with captions on its bottom edge and a blurred copy of the game above and below. The
window looks **left, center or right** where the action is, and glides there in about half a
second (or switches at once on a jump cut). Zooms and shakes move inside the window.

Where it looks is set per moment in the `frame` column of `highlights.csv`:
`3654.2/left; 3660/center; 3671.5/right` (time/where; `left`, `center`, `right`, the Spanish
names, or any number from -1 = left to 1 = right). Empty = always centered (the crosshair).
To choose, run `python -m clipper sheets "output\<vod>"`: it makes one picture per short in
`output\<vod>\sheets\` with a frame every second, its time, and a white box showing what the
centered window sees. Where the enemy, the loot or the menu the streamer talks about is outside
the box, add a keyframe. Claude Code does this step itself (see `CLAUDE.md`).

`pan_aspect` makes the window wider (1.33 shows 3/4 of the game, smaller on screen) and
`pan_top` moves it up or down. If the stream has a facecam, set the `gameplay` box: the window
then pans over the game only, and `react` cuts still show the facecam.

## Narrator, mood music and camera

On by default (turn each off in `config.yaml`):

- **Narrator** (`narrator: true`): a voice opens each short with a hook, like story-time gaming
  channels: *"¿Cómo sobrevivió?"*, *"Nadie esperaba que lograra este trickshot"*. Claude writes the
  lines and the voice is made on your PC. The default voice is Chatterbox (MIT licence, fine for
  monetized videos): animated and expressive, like a hype narrator. `narrator_energy` sets how
  excited it sounds (0.5 calm, 0.9 hype, 1.2+ over the top). It needs the extra libraries in
  `requirements-voice.txt` (setup.bat installs them) and downloads ~3 GB of voice model once;
  without a graphics card each line takes 10-30 s to make. Every line is checked with Whisper and
  made again if the voice garbled it. If Chatterbox is not installed, the tool uses Piper instead
  (small and fast, but flat): set `narrator_engine: piper` to always use it. The game and music go
  quieter while the narrator talks, and the line appears on screen.
- **Music that follows the story** (`music: music`): the `music` folder has songs sorted by mood
  (`tension`, `hype`, `funny`, `epic`, `sad`, `chill`). Claude says where the mood changes
  (tension while hunting, hype on the kill, funny on a fail). All songs are public domain (CC0):
  fine for monetized videos, no credit needed. `python tools\get_music.py` downloads them again
  if the folder is missing; add your own songs to any mood folder.
- **Camera** (`camera: true`): punch-in zooms on key moments, slow push-ins during the build-up,
  a shake on impacts, and cuts to the streamer's facecam or avatar to show the reaction (needs
  the `facecam` box in `config.yaml`).

- **No dead space** (`cut_dead_space: true`, `cut_silence: true`): jump cuts remove the
  boring parts inside each short (walking, swimming, menus, waiting) that Claude marks, plus long
  quiet pauses. Effects, narrator lines and camera moves are never cut, and everything is
  re-timed to the shorter video.

In `highlights.csv` you can change them by hand: `voiceover` (`time/text`), `music`
(`time/mood`), `cuts` (`time/seconds/type`, type = zoom, push, shake or react), `remove`
(`start-end`, the parts to cut out) and `frame` (`time/where`, pan layout), several separated by `;`.

## Tips

- Always watch a clip before posting. The tool suggests clips; you are the editor.
- Skip moments with copyrighted music: they get muted or taken down.
- If Claude's reply gives an error in `finish.bat`, ask Claude in the same chat: "Send the same answer again as valid JSON only", paste it again, and rerun `finish.bat`.

## Advanced (optional)

These need the command line, from inside the folder after running `.venv\Scripts\activate`:

- `python -m clipper run <link> --no-ai --auto`: no Claude at all; picks clips by loudness and chat activity, then renders straight away
- `python -m clipper run <link> --api`: uses the paid Claude API instead of claude.ai (needs an `ANTHROPIC_API_KEY`; not needed with Pro)
- `python -m clipper render output\<vod> --only shorts`: re-render only the shorts
- `python -m pytest`: run the tests
