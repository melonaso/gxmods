# stream-clipper

Turns a stream VOD (Twitch, YouTube, Kick, or a local file) into:

- **Vertical shorts** (1080x1920) for TikTok / Reels / YouTube Shorts, with animated word-by-word captions and a hook text
- **A YouTube compilation** (1920x1080) with fades and a ready-to-paste chapter list
- **Posting text**: title, caption, and hashtags for every clip

How it works:

1. Downloads the VOD (`yt-dlp`) and, when available, the chat replay
2. Transcribes it **on your PC** (free) with `faster-whisper`
3. Measures loudness and chat spikes to find the "hype" moments
4. **Claude** reads the transcript and those spikes, then picks the best clips and writes titles and hashtags
5. You review `highlights.csv`, then it renders everything with `ffmpeg`

---

## Windows setup (one time)

Open **PowerShell** and run:

```powershell
winget install Python.Python.3.12
winget install Gyan.FFmpeg
```

Close and reopen PowerShell, then from this folder:

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

**Claude API access** (it costs a few cents per VOD):

Create an API key at console.anthropic.com (this is a separate account from claude.ai; add a little credit), then set it:

```powershell
setx ANTHROPIC_API_KEY "sk-ant-..."
```

Reopen PowerShell after `setx`. Never put the key in a file you commit. (Alternative: Anthropic's `ant` CLI with `ant auth login`. On Windows, get it from the zip files at github.com/anthropics/anthropic-cli/releases.)

**NVIDIA GPU?** Transcription is much faster on one. Install CUDA 12 and cuDNN 9, and `device: auto` picks it up. On CPU, use `whisper_model: small` or `base`.

Then copy `config.example.yaml` to `config.yaml` and fill in `streamer_notes` (language, games, running jokes). This makes Claude's picks much better.

---

## Daily use

```powershell
.venv\Scripts\activate
python -m clipper run "https://www.twitch.tv/videos/123456789" -c config.yaml
```

1. Open `output\<vod>\highlights.csv` in Excel. Delete the rows you don't want, and fix start/end times (`12:34` or `1:02:03` both work).
2. Render:

```powershell
python -m clipper render "output\<vod>" -c config.yaml
```

Outputs are written to `output\<vod>\`:

| File | What it is |
|---|---|
| `shorts\01_*.mp4` | vertical clips, ready to upload |
| `compilation.mp4` | horizontal highlight video |
| `compilation_description.txt` | YouTube description with chapters |
| `posting_captions.txt` | title, caption, and hashtags per short |
| `metadata.json` | everything above in machine-readable form |

Useful flags:

- `--auto`: render right away and skip the review step
- `--no-ai`: pick clips by loudness/chat only, with no Claude API call (free, less smart)
- `--no-chat`: skip downloading chat replay
- `render ... --only shorts`: re-render only the shorts (or `--only compilation`)
- `--retranscribe`: ignore the cached transcript

### Layouts for shorts (`short_layout`)

- `blur` (default): the full 16:9 frame in the middle, with a blurred copy filling the background. Works for any stream.
- `crop`: center crop. Good for "just talking" streams.
- `split`: facecam on top, gameplay below. Set the `facecam` and `gameplay` boxes to the pixel area of each in the original stream (take a screenshot of the VOD to measure them).

### Tips

- Long VODs: transcription is the slowest step. Run it once; it is cached in `transcript.json`.
- Copyrighted music in the stream gets clips muted or struck. Skip those moments when you review.
- Always watch a clip before posting. The tool picks candidates; you are the editor.

## Tests

```powershell
pip install pytest
python -m pytest
```
