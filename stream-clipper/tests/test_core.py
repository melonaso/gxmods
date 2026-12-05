import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest

from clipper import highlights, signals
from clipper.captions import build_ass, chunk_words
from clipper.config import Config, CaptionStyle
from clipper.highlights import Clip, Selection
from clipper.render import short_args, vertical_filter
from clipper.transcribe import fmt_ts, words_between

SEGMENTS = [
    {"start": 10.0, "end": 12.0, "text": "no way bro", "words": [
        {"start": 10.0, "end": 10.4, "word": "no"}, {"start": 10.5, "end": 10.9, "word": "way"},
        {"start": 11.0, "end": 11.6, "word": "bro"}]},
    {"start": 40.0, "end": 41.0, "text": "vamos", "words": [{"start": 40.0, "end": 41.0, "word": "vamos"}]},
]


def clip(start, end, score=5, title="t"):
    return Clip(start=start, end=end, title=title, hook="", description="", hashtags=[], score=score, reason="")


def test_words_between_retimes_relative_to_clip():
    words = words_between(SEGMENTS, 10.2, 11.2)
    assert [w["word"] for w in words] == ["no", "way", "bro"]
    assert words[0]["start"] == 0.0 and words[1]["start"] == pytest.approx(0.3)


def test_fmt_ts():
    assert fmt_ts(65) == "1:05" and fmt_ts(3725) == "1:02:05"


def test_chunking_breaks_on_pause_and_size():
    words = [{"start": i * 0.3, "end": i * 0.3 + 0.2, "word": f"w{i}"} for i in range(5)]
    words.append({"start": 5.0, "end": 5.2, "word": "late"})
    chunks = chunk_words(words, 3)
    assert [len(c) for c in chunks] == [3, 2, 1]


def test_ass_contains_hook_and_highlight():
    ass = build_ass(words_between(SEGMENTS, 10, 12), CaptionStyle(), hook="WAIT FOR IT")
    assert "Hook,,0,0,0,,WAIT FOR IT" in ass
    assert ass.count("Dialogue: 0,") == 3
    assert "\\c&H0000E5FF" in ass and "NO" in ass


def test_clean_enforces_lengths_and_overlap():
    cfg = Config(min_clip_seconds=15, max_clip_seconds=60, max_shorts=5)
    sel = Selection(shorts=[clip(0, 200, 9), clip(30, 50, 8), clip(100, 102, 7), clip(990, 1100, 6)],
                    compilation=[clip(500, 520), clip(100, 130)], compilation_title="x")
    out = highlights.clean(sel, cfg, duration=1000)
    durations = [c.end - c.start for c in out.shorts]
    assert all(15 <= d <= 60 for d in durations)
    for a in out.shorts:
        for b in out.shorts:
            assert a is b or a.end <= b.start or a.start >= b.end
    assert all(c.end <= 1000 for c in out.shorts)
    assert [c.start for c in out.compilation] == [100, 500]


def test_csv_roundtrip_accepts_mmss(tmp_path):
    sel = Selection(shorts=[clip(10, 40, title="hola, qué tal")], compilation=[clip(60, 90)], compilation_title="c")
    highlights.save(sel, tmp_path / "h.json", tmp_path / "h.csv")
    text = (tmp_path / "h.csv").read_text(encoding="utf-8-sig").replace("10.0,40.0", "0:10,0:45")
    (tmp_path / "h.csv").write_text(text, encoding="utf-8-sig")
    loaded = highlights.load_csv(tmp_path / "h.csv")
    assert loaded.shorts[0].title == "hola, qué tal"
    assert (loaded.shorts[0].start, loaded.shorts[0].end) == (10, 45)
    assert len(loaded.compilation) == 1


def test_pick_with_claude_uses_structured_output():
    parsed = Selection(shorts=[clip(5, 30, 9, "clutch")], compilation=[clip(5, 30)], compilation_title="best")
    calls = {}

    class FakeMessages:
        def parse(self, **kw):
            calls.update(kw)
            return SimpleNamespace(stop_reason="end_turn", parsed_output=parsed,
                                   usage=SimpleNamespace(input_tokens=10, output_tokens=5))

    client = SimpleNamespace(beta=SimpleNamespace(messages=FakeMessages()))
    out = highlights.pick_with_claude(SEGMENTS, [(0, 1.0)], Config(), 100, client=client)
    assert out.shorts[0].title == "clutch"
    assert calls["output_format"] is Selection and calls["model"] == "claude-opus-5-5"
    assert "[10.0-12.0] no way bro" in calls["messages"][0]["content"]


def test_pick_with_claude_refusal_raises():
    class FakeMessages:
        def parse(self, **kw):
            return SimpleNamespace(stop_reason="refusal", parsed_output=None, usage=None)
    client = SimpleNamespace(beta=SimpleNamespace(messages=FakeMessages()))
    with pytest.raises(RuntimeError):
        highlights.pick_with_claude(SEGMENTS, [], Config(), 100, client=client)


def test_peaks_respect_gap():
    score = np.zeros(300); score[50] = 5; score[55] = 4; score[200] = 3; score[250] = 0.1
    assert signals.top_peaks(score, 5, min_gap=30) == [50, 200]


def test_vertical_filters():
    cfg = Config()
    assert "boxblur" in vertical_filter(cfg, 1920, 1080)
    cfg.short_layout = "split"
    with pytest.raises(ValueError):
        vertical_filter(cfg, 1920, 1080)
    cfg.facecam.w = cfg.facecam.h = cfg.gameplay.w = cfg.gameplay.h = 100
    assert "vstack" in vertical_filter(cfg, 1920, 1080)


def test_short_args_adds_captions_and_audio():
    args = short_args(Path("in.mp4"), clip(1, 20), Path("out.mp4"), Config(),
                      {"width": 1920, "height": 1080, "has_audio": True}, "01_x.ass")
    graph = args[args.index("-filter_complex") + 1]
    assert ",ass=01_x.ass[v];" in graph
    assert "loudnorm=I=-14:TP=-1.5:LRA=11" in graph and graph.endswith("[a]")
    assert args.count("-i") == 1


def test_audio_graph_variants(tmp_path):
    from clipper.render import audio_graph, music_files
    cfg = Config()
    song = tmp_path / "song.mp3"
    song.write_bytes(b"x")
    # voice + music: music is looped and ducked under the voice
    extra, g = audio_graph(cfg, True, song, 10)
    assert extra[:2] == ["-stream_loop", "-1"] and "sidechaincompress" in g and "volume=0.25" in g
    # silent source + music: music only, no ducking
    extra, g = audio_graph(cfg, False, song, 10)
    assert "sidechaincompress" not in g and "[0:a]" not in g
    # silent source, no music: silent track so the file still has audio
    extra, g = audio_graph(cfg, False, None, 10)
    assert "anullsrc" in extra[-1] and "loudnorm" not in g
    # music folder
    cfg.music = str(tmp_path)
    assert music_files(cfg) == [song]
    cfg.music = str(tmp_path / "missing")
    with pytest.raises(ValueError):
        music_files(cfg)


def test_config_yaml_merge(tmp_path):
    p = tmp_path / "c.yaml"
    p.write_text("max_shorts: 3\ncaptions: {size: 50}\nfacecam: {x: 5, y: 0, w: 10, h: 10}\n")
    cfg = Config.load(p)
    assert cfg.max_shorts == 3 and cfg.captions.size == 50 and cfg.captions.words_per_line == 3
    assert cfg.facecam.x == 5
    p.write_text("bogus: 1\n")
    with pytest.raises(ValueError):
        Config.load(p)


def test_zscore_has_no_edge_artifacts_on_negative_db():
    loud = np.full(100, -50.0); loud[40:50] = -20.0
    s = signals.zscore(loud)
    assert len(s) == 100 and s[0] < 0 and s[-1] < 0
    peaks = signals.top_peaks(s, 5, min_gap=20)
    assert len(peaks) == 1 and 40 <= peaks[0] < 50


REPLY = """Here are the best moments!

```json
{"shorts": [{"start": 2, "end": "0:11", "title": "No way", "hook": "WAIT", "description": "d",
             "hashtags": ["#clip"], "score": 9, "reason": "r"}],
 "compilation": [{"start": 0, "end": 12, "title": "All"}],
 "compilation_title": "Best of"}
```
Hope this helps."""


def test_parse_reply_handles_fences_text_and_mmss():
    sel = highlights.parse_reply(REPLY)
    assert sel.shorts[0].end == 11 and sel.shorts[0].hook == "WAIT"
    assert sel.compilation[0].hashtags == [] and sel.compilation_title == "Best of"


@pytest.mark.parametrize("bad", ["", "no json here", '{"shorts": [ {"start": 1,, }] }'])
def test_parse_reply_rejects_bad_input(bad):
    with pytest.raises(ValueError):
        highlights.parse_reply(bad)


def test_short_video_caps_clip_length():
    cfg = Config(min_clip_seconds=15, max_clip_seconds=60)
    assert highlights.clip_range(cfg, 13.0) == (13.0, 13.0)
    out = highlights.clean(Selection(shorts=[clip(2, 11)], compilation=[], compilation_title="x"), cfg, 13.0)
    assert (out.shorts[0].start, out.shorts[0].end) == (0.0, 13.0)
    prompt = highlights.chat_prompt(SEGMENTS, [(0, 1.0)], cfg, 13.0)
    assert "each 13-13 seconds" in prompt and "Reply with ONLY one JSON object" in prompt


def test_vertical_source_is_fit_not_blurred():
    graph = vertical_filter(Config(), 1080, 1920)
    assert "boxblur" not in graph and "pad=1080:1920" in graph


def test_import_command_end_to_end(tmp_path):
    from clipper import cli
    work = tmp_path / "vod"
    work.mkdir()
    (work / "state.json").write_text(json.dumps({"video": "x.mp4", "config": None, "duration": 13.0}))
    (work / "claude_reply.txt").write_text(REPLY, encoding="utf-8")
    assert cli.main(["import", str(work)]) == 0
    assert "No way" in (work / "highlights.csv").read_text(encoding="utf-8-sig")
    (work / "claude_reply.txt").write_text("", encoding="utf-8")
    assert cli.main(["import", str(work)]) == 1


def test_silence_detection_and_short_windows():
    assert signals.is_silent(np.full(10, -90.0))
    assert not signals.is_silent(np.array([-90.0, -20.0]))
    assert signals.is_silent(np.zeros(0))
    assert len(signals.summarize_windows(np.zeros(20))) == 10   # 2 s windows for a 20 s video
    assert len(signals.summarize_windows(np.zeros(3600))) == 120  # 30 s windows for an hour


def test_prompt_mentions_missing_speech():
    assert "no speech detected" in highlights.build_prompt([], [(0, 0.0)], Config(), 20.0)


# ---- Dr. Donut style ----

def donut_cfg(tmp_path, **extra):
    import yaml
    data = {"style": "donut", "facecam": {"x": 1400, "y": 0, "w": 480, "h": 270},
            "gameplay": {"x": 240, "y": 0, "w": 1440, "h": 1080}, **extra}
    p = tmp_path / "c.yaml"
    p.write_text(yaml.safe_dump(data))
    return Config.load(p)


def test_donut_preset_fills_only_unset_values(tmp_path):
    cfg = donut_cfg(tmp_path, captions={"size": 70})
    assert cfg.short_layout == "split" and cfg.split_ratio == 0.5 and cfg.color_boost
    assert cfg.captions.glow and cfg.captions.position == "center"
    assert cfg.captions.size == 70  # the user's own value wins
    with pytest.raises(ValueError):
        (tmp_path / "bad.yaml").write_text("style: fancy\n")
        Config.load(tmp_path / "bad.yaml")


def test_split_ratio_and_bubble_filters(tmp_path):
    cfg = donut_cfg(tmp_path)
    assert "scale=1080:960" in vertical_filter(cfg, 1920, 1080)
    cfg.short_layout = "bubble"
    vf = vertical_filter(cfg, 1920, 1080)
    assert "geq=" in vf and "overlay=60:170" in vf and vf.endswith("[v]")


def test_glow_captions_centered_with_pop_text_and_watermark():
    style = CaptionStyle(glow=True, position="center", words_per_line=2,
                         colors=["&H0000C8FF", "&H00FFE14D"])
    ass = build_ass(words_between(SEGMENTS, 10, 14), style, hook="WAIT", center_y=960,
                    texts=[(1.0, "so happy")], watermark="me", duration=5)
    assert "\\pos(540,960)" in ass and "\\blur16" in ass
    assert "*SO HAPPY*" in ass and "Wm,,0,0,0,,ME" in ass
    assert "&H00FFE14D" in ass  # second phrase gets the next colour


def test_effects_parse_csv_and_render_args(tmp_path):
    from clipper import effects
    from clipper.highlights import effects_from_text, effects_to_text
    reply = ('{"shorts":[{"start":10,"end":30,"title":"a","effects":[{"at":"0:15","sfx":"boom",'
             '"sticker":"heart"},{"at":12,"text":"no way"}]}]}')
    sel = highlights.parse_reply(reply)
    fx = sel.shorts[0].effects
    assert fx[0].at == 15 and effects_from_text(effects_to_text(fx)) == fx
    assert highlights.parse_reply('{"shorts":[{"start":1,"end":20,"title":"a","effects":null}]}')

    (tmp_path / "sfx").mkdir(); (tmp_path / "sfx" / "boom.mp3").write_bytes(b"x")
    (tmp_path / "st").mkdir(); (tmp_path / "st" / "heart.png").write_bytes(b"x")
    cfg = Config(sfx=str(tmp_path / "sfx"), stickers=str(tmp_path / "st"))
    res = effects.resolve(cfg, 10, 30, fx + [highlights.Effect(at=99, sfx="boom")])
    assert [t for t, _ in res["sfx"]] == [5] and res["texts"] == [(2, "no way")]
    args = short_args(Path("in.mp4"), clip(10, 30), Path("o.mp4"), cfg,
                      {"width": 1920, "height": 1080, "has_audio": True}, "x.ass", fx=res)
    graph = args[args.index("-filter_complex") + 1]
    assert "adelay=5000|5000" in graph and "amix=inputs=2" in graph
    assert "overlay=x=" in graph and "ass=x.ass[v]" in graph
    assert args.count("-loop") == 1


def test_prompt_lists_available_effects():
    cfg = Config()  # bundled sfx/ and stickers/ folders
    p = highlights.build_prompt([], [(5, 1.0)], cfg, 60)
    assert "boom" in p and "heart" in p
