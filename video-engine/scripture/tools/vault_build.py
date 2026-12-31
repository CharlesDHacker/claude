#!/usr/bin/env python3
"""Build the per-video notes of the Obsidian vault (vault/Videos/...).

Run from video-engine/scripture:  python3 tools/vault_build.py
Re-run after every new or changed video. Each note is regenerated from
episodes/<ep>.lines.json, episodes/<ep>.shots.json and videos/*.mp4.
Anything written below the "## Production notes" heading of an existing note
is kept, so hand-written notes survive a rebuild.
"""
import json, os, re, subprocess, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VAULT = os.path.join(ROOT, "vault")
KEEP = "## Production notes"

SERIES = {
    "ep": ("bible", "Bible Stories", "Toby and Selah explain a Bible story (2D renderer)."),
    "jp": ("japan-myths", "Japanese Myths", "Mio and Kon the fox explain a Japanese legend."),
    "ut": ("game-lore", "Game Lore", "The Lorekeeper explains the lore of a game character."),
    "an": ("anime-explainers", "Anime Explainers", "Anime power explainers (AN01 was scrapped before delivery)."),
    "av": ("time-tours", "Zib's Time Tours", "Zib, a stern alien, and Rivet, his little blue droid, travel to the real past to check the stories Earth tells."),
    "es": ("escape", "How You'd Escape", "The Escape Guy, in a new outfit each time, gets out of a famous impossible place (3D ink look)."),
    "ho": ("horror", "Horror Scenarios", "You are Nick, a normal guy, and something is wrong in your house. Second person, with rules and a clock (dark 3D ink look)."),
    "mr": ("movie-recaps", "Movie Recaps", "Ollie and Kern recap a whole movie."),
    "op": ("one-piece", "One Piece Explained", "Anime explainers in the reference creator's style, single narrator."),
    "x":  ("kids-books", "Kids' Books", "Graphic-novel comparisons and rankings."),
}
# episode stem -> finished file in videos/ (only where the name differs from the stem)
VIDEO = {
    "ep01-balaam": "balaam", "ep02-giants": "goliath-had-brothers", "ep03-jonah": "jonah",
    "ep04-prodigal": "prodigal-son-PREVIEW", "ep05-daniel": "daniel", "ep06-gideon": "gideon",
    "ep07-esther": "esther", "ep08-peter": "peter",
    "jp01-orochi": "orochi", "jp02-takeru": "yamato-takeru", "jp03-tamamo": "tamamo-no-mae",
    "jp04-masakado": "masakado", "jp05-shuten": "shuten-doji", "jp06-benkei": "benkei",
    "jp07-hoichi": "hoichi", "jp08-nue": "nue", "jp09-inari": "japans-anubis",
    "jp10-mio": "how-mio-met-kon", "jp11-thanks": "japans-thanksgiving",
    "jp12-daji": "she-destroyed-two-kingdoms", "jp13-kuzunoha": "japans-greatest-sorcerer-was-half-fox",
    "jp14-yukionna": "she-never-aged", "jp15-kiyohime": "kiyohime", "jp16-urashima": "urashima",
    "jp17-kamikaze": "kamikaze", "jp18-tsuna": "jp18-tsuna",
    "mr01-maze": "mr01-maze-runner", "mr02-quiet": "mr02-quiet-place", "mr03-home": "mr03-home-alone",
    "op01-katakuri": "op01-katakuri", "op02-usopp": "op02-usopp", "op03-chopper": "op03-chopper",
    "op04-vegapunk": "op04-vegapunk", "op05-beasts": "op05-beasts-pirates",
    "op06-kuma": "op06-kuma-nothing-happened",
    "es01-pyramid": "es01-pyramid-tiktok", "jp23-issun": "jp23-issun-tiktok", "jp24-kachikachi": "jp24-kachikachi-tiktok", "op13-clown": "op13-clown-tiktok", "jp25-teapot": "jp25-tiktok", "op14-poster": "op14-tiktok", "op15-chest": "op15-tiktok", "jp26-bride": "jp26-tiktok", "jp27-santa": "jp27-tiktok", "op16-trash": "op16-tiktok", "jp28-hats": "jp28b-tiktok", "jp22-momotaro": "jp22b-tiktok", "jp29-luckycat": "jp29-tiktok", "op17-breathe": "op17-tiktok", "op18-boat": "op18b-tiktok", "ut02-lazy": "ut02-lazy-tiktok", "es02-avalanche": "es02-avalanche-tiktok", "es03-alcatraz": "es03-alcatraz-tiktok", "ho01-attic": "ho01-attic-tiktok",
    "x01-bookbrawl": "book-brawl-big-nate-vs-wimpy-kid", "x02-bignate": "big-nate-vs-wimpy-kid-essay",
    "x03-top10q": "top-10-graphic-novels", "x04-creators": "people-behind-the-top-10",
}
SUPERSEDED = {"x03-nums": "draft numbers pass, replaced by x03-top10q",
              "x03-top10": "first cut, replaced by x03-top10q"}


def sh(*a):
    try:
        return subprocess.run(a, capture_output=True, text=True, cwd=ROOT).stdout.strip()
    except Exception:
        return ""


def shown(l):
    """The line as the captions show it (naming rule: real names are only for the voice)."""
    if not l.get("capw"):
        return clean(l.get("say", ""))
    W = clean(l["say"]).split()
    for i, q in l["capw"].items():
        W[int(i)] = q
    return " ".join(w for w in W if w)


def clean(say):
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", "", say)).strip()


def shots_info(stem):
    p = os.path.join(ROOT, "episodes", stem + ".shots.json")
    if not os.path.exists(p):
        return None
    d = json.load(open(p))
    shots = d["shots"] if isinstance(d, dict) else d
    sets, cast, moods, renderer = [], [], [], set()
    for s in shots:
        renderer.add("3D hybrid (p3d)" if s.get("scene") == "p3d" or "cam3" in s else "2D canvas")
        o = s.get("o") or {}
        st = o.get("set") or (s.get("scene") if s.get("scene") not in ("p3d", "jp") else None)
        if isinstance(st, str) and st and st not in sets:
            sets.append(st)
        for a in o.get("actors") or []:
            if not isinstance(a, dict):
                continue
            n = a.get("c") or a.get("fn") or a.get("type")
            if isinstance(n, str) and n not in cast and n not in ("memory", "draw", "paper", "fx"):
                cast.append(n)
        m = s.get("music")
        if isinstance(m, str) and m not in moods:
            moods.append(m)
    return {"n": len(shots), "sets": sets, "cast": cast, "music": moods,
            "renderer": " + ".join(sorted(renderer))}


def video_info(stem):
    name = VIDEO.get(stem)
    if not name:
        return None
    p = os.path.join(ROOT, "videos", name + ".mp4")
    if not os.path.exists(p):
        return None
    dur = sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p)
    return {"path": "videos/" + name + ".mp4", "dur": float(dur or 0), "mb": os.path.getsize(p) / 1e6}


def build():
    notes = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "episodes", "*.lines.json"))):
        stem = os.path.basename(f)[:-len(".lines.json")]
        pre = re.match(r"[a-z]+", stem).group(0)
        key, sname, sdesc = SERIES[pre]
        d = json.load(open(f))
        title = d.get("title") or stem
        sub = d.get("subtitle") or ""
        vi, si = video_info(stem), shots_info(stem)
        date = sh("git", "log", "--diff-filter=A", "--format=%as", "--", f).splitlines()
        date = date[-1] if date else "2026-12-10"
        if stem in SUPERSEDED:
            status = "superseded"
        elif vi and "PREVIEW" in vi["path"]:
            status = "preview"
        elif vi:
            status = "published"
        else:
            status = "in-progress"
        notes.setdefault(key, []).append(dict(stem=stem, d=d, title=title, sub=sub, vi=vi, si=si,
                                               date=date, status=status, sname=sname, sdesc=sdesc))
    os.makedirs(os.path.join(VAULT, "Videos"), exist_ok=True)
    for key, eps in notes.items():
        folder = os.path.join(VAULT, "Videos", key)
        os.makedirs(folder, exist_ok=True)
        for i, e in enumerate(eps):
            write_note(folder, e, eps[i - 1] if i else None, eps[i + 1] if i + 1 < len(eps) else None)
        write_series_index(folder, eps)
    write_videos_index(notes)


def write_note(folder, e, prev, nxt):
    stem, d = e["stem"], e["d"]
    path = os.path.join(folder, stem + ".md")
    kept = ""
    if os.path.exists(path):
        old = open(path).read()
        if KEEP in old:
            kept = old.split(KEEP, 1)[1]
            kept = kept.split("\nRelated:", 1)[0].strip("\n")
    code = stem.split("-")[0].upper()
    voices = d.get("voices") or {}
    vtxt = ", ".join(f"{k} ({v.get('name', v.get('voice_id', ''))})" if isinstance(v, dict) else f"{k} ({v})"
                     for k, v in voices.items()) or "n/a"
    L = ["---", f'title: "{code}: {e["title"].replace(chr(34), "")}"', f"date: {e['date']}",
         f"tags: [video, {stem.split('-')[0][:2] if stem[0] != 'x' else 'x'}, {e['status']}]",
         f'aliases: ["{e["title"].replace(chr(34), "")}"]', "---", "",
         f"# {code}: {e['title']}", ""]
    if e["sub"]:
        L += [f"*{e['sub']}*", ""]
    L += ["| | |", "|---|---|", f"| Series | {e['sname']} |", f"| Status | {e['status']} |"]
    if stem in SUPERSEDED:
        L.append(f"| Note | {SUPERSEDED[stem]} |")
    if d.get("source"):
        L.append(f"| Source | {d['source']} |")
    L.append(f"| Voices | {vtxt} |")
    if e["vi"]:
        v = e["vi"]
        L.append(f"| Video | `{v['path']}` ({v['dur']:.1f} s, {v['mb']:.0f} MB) |")
    else:
        L.append("| Video | not rendered yet |")
    si = e["si"]
    if si:
        L.append(f"| Renderer | {si['renderer']} |")
        L.append(f"| Shots | {si['n']} |")
        if si["sets"]:
            L.append(f"| Sets | {', '.join(si['sets'])} |")
        if si["cast"]:
            L.append(f"| Cast | {', '.join(si['cast'][:14])} |")
        if si["music"]:
            L.append(f"| Music cues | {', '.join(si['music'][:6])} |")
    L += [f"| Script | `episodes/{stem}.lines.json` |"]
    if si:
        gen = f"episodes/gen/gen{stem.split('-')[0]}.py"
        if os.path.exists(os.path.join(ROOT, gen)):
            L.append(f"| Shot generator | `{gen}` |")
        L.append(f"| Shots file | `episodes/{stem}.shots.json` |")
    words = sum(len(clean(l.get("say", "")).split()) for l in d["lines"])
    L += ["", f"## Script ({len(d['lines'])} lines, {words} words)", ""]
    for l in d["lines"]:
        L.append(f"- **{l.get('id', '')}** ({l.get('who', '')}): {shown(l)}")
    L += ["", KEEP, ""]
    L.append(kept if kept.strip() else "_Nothing logged yet. Add notes here; the build script keeps this section._")
    rel = ["[series index](INDEX.md)"]
    if prev:
        rel.append(f"[previous: {prev['stem']}]({prev['stem']}.md)")
    if nxt:
        rel.append(f"[next: {nxt['stem']}]({nxt['stem']}.md)")
    rel.append("[pipeline](../../Pipeline/pipeline-overview.md)")
    L += ["", "Related: " + ", ".join(rel), ""]
    open(path, "w").write("\n".join(L))


def write_series_index(folder, eps):
    e0 = eps[0]
    L = ["---", f'title: "{e0["sname"]}"', "date: 2026-12-10", "tags: [index, series]", "---", "",
         f"# {e0['sname']}", "", e0["sdesc"], "",
         "| Episode | Title | Status | Length |", "|---|---|---|---|"]
    for e in eps:
        ln = f"{e['vi']['dur']:.0f} s" if e["vi"] else ""
        L.append(f"| [{e['stem']}]({e['stem']}.md) | {e['title']} | {e['status']} | {ln} |")
    L += ["", "Read an episode note for its script, cast, sets, files and production notes.", "",
          "Related: [all videos](../INDEX.md), [series bible](../../Pipeline/series-and-cast.md)", ""]
    open(os.path.join(folder, "INDEX.md"), "w").write("\n".join(L))


def write_videos_index(notes):
    L = ["---", 'title: "Videos"', "date: 2026-12-10", "tags: [index, videos]", "---", "", "# Videos", "",
         "One note per video, generated by `tools/vault_build.py` (re-run after every video).", ""]
    tot = pub = 0
    for key, eps in notes.items():
        n = len(eps); p = sum(1 for e in eps if e["status"] in ("published", "preview"))
        tot += n; pub += p
        L.append(f"- [{eps[0]['sname']}]({key}/INDEX.md): {eps[0]['sdesc']} {p} of {n} rendered.")
    L += ["", f"{pub} of {tot} scripted episodes have a finished video.", "",
          "Related: [home](../INDEX.md), [ideas backlog](../Log/ideas-backlog.md)", ""]
    open(os.path.join(VAULT, "Videos", "INDEX.md"), "w").write("\n".join(L))


if __name__ == "__main__":
    build()
    print("vault notes written to", VAULT)
