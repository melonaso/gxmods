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


# ---- narrator, mood music, camera ----

def test_reply_with_voiceover_music_cuts_round_trips_csv(tmp_path):
    reply = ('{"shorts":[{"start":10,"end":30,"title":"a","voiceover":[{"at":"0:10","text":"¿Cómo sobrevivió?"}],'
             '"music":[{"at":10,"mood":"tension"},{"at":21,"mood":"hype"}],'
             '"cuts":[{"at":20,"dur":1.2,"type":"zoom"},{"at":21,"dur":0.4,"type":"shake"}]}]}')
    sel = highlights.parse_reply(reply)
    c = sel.shorts[0]
    assert c.voiceover[0].at == 10 and c.music[1].mood == "hype" and c.cuts[1].type == "shake"
    assert highlights.parse_reply('{"shorts":[{"start":1,"end":20,"title":"a","cuts":null}]}').shorts[0].cuts == []
    highlights.save(sel, tmp_path / "h.json", tmp_path / "h.csv")
    back = highlights.load_csv(tmp_path / "h.csv").shorts[0]
    assert back.voiceover == c.voiceover and back.music == c.music and back.cuts == c.cuts


def mood_lib(tmp_path):
    for mood in ("tension", "hype", "funny"):
        (tmp_path / "m" / mood).mkdir(parents=True)
        for n in (1, 2):
            (tmp_path / "m" / mood / f"{mood}{n}.mp3").write_bytes(b"x")
    return Config(music=str(tmp_path / "m"))


def test_music_plan_follows_moods(tmp_path):
    from clipper import music
    from clipper.highlights import MusicCue
    cfg = mood_lib(tmp_path)
    assert music.moods(cfg) == ["funny", "hype", "tension"]
    c = clip(100, 124).model_copy(update={"music": [
        MusicCue(at=100, mood="tension"), MusicCue(at=116, mood="hype"),
        MusicCue(at=119, mood="hype"), MusicCue(at=122, mood="nope")]})
    parts = music.plan(cfg, c, 1)
    # same mood twice (and an unknown mood falling back to hype) keeps one song going
    assert [(a, b, p.name) for a, b, p in parts] == [(0.0, 16.0, "tension2.mp3"), (16.0, 24.0, "hype1.mp3")]
    # no plan: the default mood for the whole short
    assert [p.parent.name for _, _, p in music.plan(cfg, clip(0, 20), 0)] == ["hype"]


def test_camera_cuts_and_react(tmp_path):
    from clipper import camera
    from clipper.highlights import Cut
    cfg = Config()
    c = clip(10, 30).model_copy(update={"effects": [highlights.Effect(at=15, sfx="boom")]})
    assert camera.clip_cuts(c, cfg) == [(4.9, 5.9, "zoom"), (5.0, 5.4, "shake")]  # automatic
    c = c.model_copy(update={"cuts": [Cut(at=12, dur=3, type="push"), Cut(at=20, dur=1.5, type="react"),
                                      Cut(at=25, dur=1, type="spin")]})
    cuts = camera.clip_cuts(c, cfg)
    assert [k for *_, k in cuts] == ["push", "react"]
    vf = vertical_filter(cfg, 1080, 1920, cuts)
    assert "perspective=" in vf and "eval=frame" in vf and "overlay=0:0" not in vf  # no facecam box
    cfg = donut_cfg(tmp_path)
    vf = vertical_filter(cfg, 1920, 1080, cuts)
    assert "[fin]crop=480:270:1400:0" in vf and "enable='between(t,10.0,11.5)'" in vf
    assert vf.startswith("[0:v]fps=30,split[vin][fin];") and vf.endswith("[v]")
    cfg.camera = False
    assert "perspective" not in vertical_filter(cfg, 1920, 1080, cuts)


def test_audio_graph_with_mood_parts_and_narrator(tmp_path):
    from clipper.render import audio_graph
    cfg = Config()
    a, b, n = tmp_path / "a.mp3", tmp_path / "b.mp3", tmp_path / "vo.wav"
    extra, g = audio_graph(cfg, True, None, 20, music_parts=[(0, 12, a), (12, 20, b)], narration=[(0.5, n)])
    assert extra.count("-i") == 3 and extra.count("-stream_loop") == 2
    assert "adelay=12000|12000" in g and "adelay=500|500" in g
    assert g.count("sidechaincompress") == 2 and "apad=whole_dur=20.00" in g and g.endswith("[a]")


def test_narration_shown_like_hook_and_prompt_mentions_tools(tmp_path):
    style = CaptionStyle(glow=True, colors=["&H0000C8FF"])
    ass = build_ass([], style, narration=[(0.0, 2.1, "¿Cómo sobrevivió?")], duration=20, hook_y=380)
    assert "¿CÓMO SOBREVIVIÓ?" in ass and "\\pos(540,380)" in ass and "0:00:02.40" in ass
    cfg = mood_lib(tmp_path)
    p = highlights.build_prompt([], [(5, 1.0)], cfg, 60)
    assert "Music moods available: funny, hype, tension" in p and "do not use 'react'" in p
    assert '"voiceover"' in highlights.chat_prompt([], [(5, 1.0)], cfg, 60)


def test_narrator_voice_names():
    from clipper import voice
    with pytest.raises(ValueError):
        voice.model_path("davefx", Path("/nonexistent"))
    assert "asetrate=22050*0.94" in voice.narrator_filter()


def test_narrator_line_checks():
    from clipper import voice
    # accents, case and punctuation don't matter; a wrong or rambling take scores low
    assert voice.similarity(" y aun asi le dieron un premio", "Y aún así... ¡le dieron un premio!") > 0.95
    assert voice.similarity("el book mas odiado de fortnite", "El bug más odiado de Fortnite") > 0.8
    assert voice.similarity("por favor que alguien lo arregle hace un momento asi que alguien lo "
                            "arregle y este sentayal unos atos", "Por favor, que alguien lo arregle") < 0.8
    assert 3.5 < voice.max_seconds("Por favor... que alguien lo arregle.") < 5.5


def test_narrator_engine_choice_and_fallback(monkeypatch):
    import builtins
    from clipper import voice
    monkeypatch.setattr(voice, "_loaded", {})
    assert voice.engine(Config(narrator_engine="piper")) == "piper"
    with pytest.raises(ValueError):
        voice.engine(Config(narrator_engine="robot"))
    real_import = builtins.__import__

    def no_chatterbox(name, *a, **k):
        if name.startswith("chatterbox"):
            raise ImportError("not installed")
        return real_import(name, *a, **k)

    monkeypatch.setattr(builtins, "__import__", no_chatterbox)
    assert voice.engine(Config()) == "piper"  # default chatterbox falls back when missing
    assert voice.reference(Config(narrator_ref="builtin")) is None


# ---- dead space (jump cuts) ----

def test_dead_space_keep_and_condense():
    from clipper import timeline
    from clipper.highlights import Cut, Line, MusicCue, Span
    cfg = Config(cut_silence=False)
    c = clip(100, 130).model_copy(update={
        "remove": [Span(start=105, end=110), Span(start=120, end=124)],
        "effects": [highlights.Effect(at=125, sfx="boom")],
        "voiceover": [Line(at=100, text="hola"), Line(at=107, text="x")],
        "music": [MusicCue(at=100, mood="tension"), MusicCue(at=125, mood="hype")],
        "cuts": [Cut(at=106, dur=1, type="zoom"), Cut(at=118, dur=4, type="push")]})
    keep = timeline.keep_spans(c, cfg)
    assert keep == [(0.0, 5.0), (10.0, 20.0), (24.0, 30.0)]
    out = timeline.condense(c, keep)
    assert out.end == 121 and out.effects[0].at == 116  # 125 - 5 - 4
    assert out.voiceover[1].at == 105  # inside a cut part: moves to where the next piece starts
    assert [x.type for x in out.cuts] == ["push"] and out.cuts[0].dur == 2  # zoom fell in a cut
    assert timeline.out_pieces(keep) == [(0.0, 5.0), (5.0, 15.0), (15.0, 21.0)]
    words = [{"start": 1.0, "end": 1.5, "word": "a"}, {"start": 7.0, "end": 7.5, "word": "gone"},
             {"start": 12.0, "end": 12.4, "word": "b"}]
    assert [(w["word"], w["start"]) for w in timeline.remap_words(words, keep)] == [("a", 1.0), ("b", 7.0)]
    cfg.cut_dead_space = False
    assert timeline.keep_spans(c, cfg) is None


def test_quiet_spans_and_protection():
    from clipper import timeline
    levels = np.array([-10.0] * 20 + [-50.0] * 30 + [-10.0] * 20)  # 2 s talk, 3 s quiet, 2 s talk
    assert timeline.quiet_spans(levels, 1.2) == [(2.2, 4.8)]
    assert timeline.quiet_spans(levels, 4.0) == []
    c = clip(0, 7).model_copy(update={"effects": [highlights.Effect(at=3.5, sfx="boom")]})
    assert timeline._subtract([(2.2, 4.8)], timeline.protected(c)) == [(2.2, 2.7), (4.3, 4.8)]


def test_short_args_with_jump_cuts(tmp_path):
    keep = [(0.0, 5.0), (10.0, 20.0)]
    args = short_args(Path("in.mp4"), clip(100, 130), Path("o.mp4"), Config(),
                      {"width": 1920, "height": 1080, "has_audio": True}, None, keep=keep)
    graph = args[args.index("-filter_complex") + 1]
    assert args[args.index("-t") + 1] == "30.00" and args[-args[::-1].index("-t")] == "15.00"
    assert "select='between(t,0.0,5.0)+between(t,10.0,20.0)',setpts=N/30/TB" in graph
    assert "concat=n=2:v=0:a=1[gcut]" in graph and "[gcut]aformat" in graph
    from clipper import camera
    assert camera.jump_cuts([(0, 5), (5, 15), (15, 20)]) == [(5, 15, "jump")]
    assert "min(1+" in camera.move_filter([(5, 15, "jump")], 1.2)


# ---- pan layout: a wide game window that looks left / center / right ----

def test_pan_positions_ease_between_keyframes():
    from clipper import camera
    assert camera.pan_expr([]) == "0" and camera.pan_at([], 3) == 0
    frames = [(2.0, -1.0), (6.0, 1.0), (9.0, 1.0)]
    assert camera.pan_at(frames, 0) == 0 and camera.pan_at(frames, 2.3) == pytest.approx(-0.5)  # half way there
    assert camera.pan_at(frames, 5) == -1 and camera.pan_at(frames, 7) == 1
    expr = camera.pan_expr(frames)
    assert expr.startswith("0+(-1)*clip((t-2)/0.6,0,1)") and expr.count("clip(") == 6  # 9.0 adds nothing
    assert camera.pan_expr([(0.0, 1.0)]) == "1"  # a keyframe at the start: no move, just look there
    snapped = camera.at_cuts(frames, [6.02])  # on a jump cut: switch at once, no pan
    assert snapped[1] == (6.0, 1.0, 0.0) and "+(2)*gte(t,6)" in camera.pan_expr(snapped)
    assert camera.pan_at(snapped, 5.99) == -1 and camera.pan_at(snapped, 6.0) == 1


def test_pan_layout_filter_window_and_captions(tmp_path):
    from clipper.render import caption_y, pan_window
    cfg = Config(short_layout="pan")
    assert pan_window(cfg, 1920, 1080) == (1080, 1080, 360)
    assert caption_y(cfg, 1920, 1080) == 1440  # captions on the window's bottom edge
    vf = vertical_filter(cfg, 1920, 1080, [(1.0, 2.0, "zoom")], [(3.0, 1.0)])
    assert "crop=1080:1080:x='840*(1+(0+(1)*clip((t-3)/0.6,0,1)" in vf
    assert "boxblur" in vf and "overlay=0:360" in vf and vf.endswith("[v]")
    assert vf.index("perspective=") < vf.index("[fg]")  # zooms move the game window only
    cfg.pan_aspect = 1.33
    assert pan_window(cfg, 1920, 1080) == (1436, 812, 360)
    cfg.gameplay.w, cfg.gameplay.h, cfg.gameplay.x = 1440, 1080, 240  # facecam cut off first
    assert "[b]crop=1440:1080:240:0,crop=1436:1080:x='4*(1+(0))/2'" in vertical_filter(cfg, 1920, 1080)
    assert caption_y(cfg, 1080, 1920) == 960  # vertical source: plain fit, no window
    assert Config.load(None).short_layout == "blur"
    p = tmp_path / "c.yaml"
    p.write_text("style: donut\n")
    assert Config.load(p).short_layout == "pan"  # donut without a facecam box


def test_frame_keyframes_csv_reply_and_condense(tmp_path):
    from clipper import camera, timeline
    from clipper.highlights import Span, frame_from_text, frame_to_text
    frames = frame_from_text("10/left; 12.5/derecha; 1:00/0.5; 20/centro; 30/3")
    assert [(f.at, f.x) for f in frames] == [(10, -1), (12.5, 1), (60, 0.5), (20, 0), (30, 1)]
    assert frame_to_text(frames) == "10.0/left; 12.5/right; 60.0/0.5; 20.0/center; 30.0/right"
    sel = highlights.parse_reply('{"shorts": [{"start": 0, "end": 30, "title": "a", '
                                 '"frame": [{"at": "0:05", "x": "right"}, {"at": 9}]}]}')
    assert [(f.at, f.x) for f in sel.shorts[0].frame] == [(5, 1), (9, 0)]
    highlights.save(sel, tmp_path / "h.json", tmp_path / "h.csv")
    assert highlights.load_csv(tmp_path / "h.csv").shorts[0].frame == sel.shorts[0].frame
    c = clip(100, 130).model_copy(update={"frame": frame_from_text("103/left; 112/right; 140/left"),
                                          "remove": [Span(start=105, end=110)]})
    assert camera.clip_frames(c) == [(3.0, -1.0), (12.0, 1.0)]  # outside the clip: dropped
    out = timeline.condense(c, timeline.keep_spans(c, Config(cut_silence=False)))
    assert camera.clip_frames(out) == [(3.0, -1.0), (7.0, 1.0)]


def test_sheet_args_label_vod_time_and_show_window():
    from clipper.render import sheet_args
    args = sheet_args(Path("in.mp4"), clip(3654.2, 3684.2), Path("s.png"), Config(short_layout="pan"),
                      {"width": 1920, "height": 1080})
    vf = args[args.index("-vf") + 1]
    assert args[:2] == ["-ss", "3654.20"] and "fps=1/1," in vf and "tile=5x7" in vf
    assert "%{pts\\:hms\\:3654.20}" in vf and "drawbox=x=iw*0.2188" in vf


def test_caption_phrases_never_overlap():
    import re
    words = [{"start": 0.0, "end": 0.4, "word": "perdón"}, {"start": 0.4, "end": 0.95, "word": "por"},
             {"start": 0.8, "end": 1.2, "word": "llevarte"}, {"start": 1.2, "end": 1.6, "word": "maldito"}]
    for glow in (False, True):
        ass = build_ass(words, CaptionStyle(words_per_line=2, glow=glow))
        spans = sorted({tuple(re.findall(r"Dialogue: \d,([\d:.]+),([\d:.]+),Cap", ass)[k])
                        for k in range(ass.count(",Cap,"))})
        for (a1, b1), (a2, b2) in zip(spans, spans[1:]):
            assert b1 <= a2, (b1, a2)


def test_chunks_do_not_mix_sentences():
    words = [{"start": 0.0, "end": 0.3, "word": "puede"}, {"start": 0.3, "end": 0.6, "word": "ser!"},
             {"start": 0.6, "end": 0.9, "word": "Bueno,"}, {"start": 0.9, "end": 1.2, "word": "ya"}]
    assert [[w["word"] for w in c] for c in chunk_words(words, 3)] == [["puede", "ser!"], ["Bueno,", "ya"]]
    words[0]["word"] = "¡Ser!"
    assert [len(c) for c in chunk_words(words[:1] + words[2:], 3)] == [1, 2]
