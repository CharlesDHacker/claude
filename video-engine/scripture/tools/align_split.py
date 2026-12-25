"""Split one batch TTS take into per-line clips by forced alignment (PocketSphinx), and keep per-word timings.
Usage: python3 align_split.py take.mp3 episodes/X.lines.json SPEAKER OUT_DIR
Writes OUT_DIR/<id>.wav for each of SPEAKER's lines (in script order) and OUT_DIR/words.json {id: [[word, start, end], ...]}
with times relative to each clip. Cut points sit in the middle of the silence between lines, so nothing is clipped."""
import sys, os, json, re, os, subprocess, wave, numpy as np
from pocketsphinx import Decoder, get_model_path
take, lines_p, who, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
EXTRA = {"gaimon": "G EY M AH N", "paler": "P EY L ER", "heh": "HH EH", "yah": "Y AA", "persimmon": "P ER S IH M AH N", "papyrus": "P AH P AY R AH S", "squeaky": "S K W IY K IY", "jailer": "JH EY L ER", "basketballs": "B AE S K AH T B AO L Z", "farts": "F AA R T S", "fart": "F AA R T", "farting": "F AA R T IH NG", "tea's": "T IY Z", "teapots": "T IY P AA T S", "duval": "D UW V AA L", "sanji's": "S AA N JH IY Z", "sans": "S AE N Z", "undertale": "AH N D ER T EY L", "swordsman": "S AO R D Z M AH N", "oof": "UH F", "ew": "IY UW", "ogres": "OW G ER Z", "hoodie": "HH UH D IY", "streetlight": "S T R IY T L AY T", "kaguya": "K AA G UW Y AA", "momotaro": "M OW M OW T AA R OW", "onigashima": "OW N IY G AA SH IY M AA", "kappa": "K AA P AH", "yokai": "Y OW K AY", "kids'": "K IH D Z", "naruto": "N AA R UW T OW", "minato": "M IH N AA T OW", "rasengan": "R AA S EH N G AA N", "kakashi": "K AA K AA SH IY", "chidori": "CH IY D AO R IY", "jiraiya": "JH IH R AY AH", "rasenshuriken": "R AA S EH N SH UH R IH K EH N", "tsunade": "S UW N AA D EY", "jutsu": "JH UH T S UW", "chakra": "CH AA K R AH", "uzume": "UW Z UW M EY", "fruit's": "F R UW T S", "jinbe": "JH IH N B EY", "lunarians": "L UW N EH R IY AH N Z", "mihawk": "M IY HH AO K", "original's": "ER IH JH AH N AH L Z", "outranked": "AW T R AE NG K T", "vegapunk": "V EH G AH P AH NG K", "government's": "G AH V ER N M AH N T S", "hazard": "HH AE Z ER D", "aokiji": "AA OW K IY JH IY", "sengoku": "S EH NG G OW K UW", "punk": "P AH NG K", "pedalled": "P EH D AH L D", "tundra": "T AH N D R AH", "there's": "DH EH R Z", "kaido": "K AY D OW", "ace's": "EY S IH Z", "akainu": "AA K AY N UW", "blackbeard": "B L AE K B IH R D", "gol": "G OW L", "marineford": "M ER IY N F AO R D", "whitebeard": "W AY T B IH R D", "laboon": "L AH B UW N", "rumbar": "R AH M B AA R", "florian": "F L AO R IY AH N", "revive": "R IY V AY V", "brook": "B R UH K", "kuma": "K UW M AH", "zoro": "Z AO R OW", "zoro's": "Z AO R OW Z", "sorbet": "S AO R B EY", "tobi": "T OW B IY", "roppo": "R AA P OW", "gifters": "G IH F T ER Z", "smiles": "S M AY L Z", "all-star's": "AO L S T AA R Z", "all-stars": "AO L S T AA R Z", "onigashima": "OW N IY G AA SH IY M AH", "skull-shaped": "S K AH L SH EY P T", "hiriluk": "HH IH R IH L UH K", "hiriluk's": "HH IH R IH L UH K S", "kureha": "K UH R EH HH AH", "wapol": "W AA P AA L", "goooo": "G OW", "bb": "B IY B IY", "marv's": "M AA R V Z", "marv": "M AA R V", "mccallisters": "M AH K AE L IH S T ER Z", "ohhh": "OW", "marley": "M AA R L IY", "kevin's": "K EH V IH N Z", "soundproof": "S AW N D P R UW F", "monster's": "M AA N S T ER Z", "gally": "G AE L IY", "alby": "AE L B IY", "minho": "M IH N HH OW", "griever": "G R IY V ER", "grievers": "G R IY V ER Z", "griever's": "G R IY V ER Z", "glade": "G L EY D", "teresa": "T ER EY S AH", "boop": "B UW P", "whoa": "W OW", "oa": "OW", "popcorn's": "P AA P K AO R N Z", "maze's": "M EY Z IH Z", "thomas's": "T AA M AH S IH Z", "chuck": "CH AH K", "katakuri": "K AA T AA K UW R IY", "sanji": "S AA N JH IY", "doflamingo's": "D OW F L AH M IH NG G OW Z", "dressrosa": "D R EH S R OW S AH", "haki": "HH AA K IY", "insanely": "IH N S EY N L IY", "tatababasco": "T AA T AH B AH B AE S K OW", "tontatta": "T AA N T AA T AH", "usopp": "UW S AA P", "usopp's": "UW S AA P S", "katakuri's": "K AA T AA K UW R IY Z", "luffy": "L AH F IY", "luffy's": "L AH F IY Z", "flampe": "F L AA M P EY", "berry": "B EH R IY", "snakeman": "S N EY K M AE N", "higekiri": "HH IY G EH K IY R IY", "kitano": "K IY T AA N OW", "kyoto's": "K IY OW T OW Z", "tenmangu": "T EH N M AA NG G UW", "tsuna": "T S UW N AA", "sweh": "S W EH", "nah": "N AA", "gah": "G AA", "tah": "T AA", "keh": "K EH", "zah": "Z AA", "kee": "K IY", "kublai": "K UW B L AY", "seventy-four": "S EH V AH N T IY F AO R", "tah-keh-zah-kee": "T AA K EH Z AA K IY", "sweh-nah-gah": "S W EH N AA G AA", "kamikaze": "K AA M IY K AA Z IY", "urashima": "UH R AA SH IY M AA", "otohime": "OW T OW HH IY M EY", "neh": "N EH", "ee": "IY", "taro": "T AA R OW", "anchin": "AA N CH IY N", "kumano": "K UW M AA N OW", "innkeeper's": "IH N K IY P ER Z", "kiyohime": "K IY Y OW HH IY M EY", "hidaka": "HH IY D AA K AH", "ferryman": "F EH R IY M AH N", "dojo": "D OW JH OW", "ji": "JH IY", "woodcutters": "W UH D K AH T ER Z", "mosaku": "M OW S AA K UW", "minokichi": "M IY N OW K IY CH IY", "yuki": "Y UW K IY", "ferryman's": "F EH R IY M AH N Z", "aww": "AW", "yasuna": "Y AA S UW N AA", "shinoda": "SH IY N OW D AH", "kuzunoha": "K UW Z UW N OW HH AA", "izumi": "IY Z UW M IY", "seimei": "S EY M EY", "onmyoji": "OW N M Y OW JH IY", "abe": "AA B EY", "daji": "D AA JH IY", "zhou": "JH OW", "kayo": "K AA Y OW", "bao": "B AW", "si": "S IY", "behead": "B IH HH EH D", "kon": "K OW N", "niinamesai": "N IY N AA M EY S AY", "inari": "IH N AA R IY", "fushimi": "F UW SH IY M IY", "anubis": "AH N UW B IH S", "jackal": "JH AE K AH L", "storehouse": "S T AO R HH AW S", "ura": "UH R AH", "dan-no-ura": "D AA N N OW UH R AH", "heike": "HH EY K EY", "shimonoseki": "SH IY M OW N OW S EH K IY", "akama": "AA K AA M AA", "earless": "IH R L AH S", "sutras": "S UW T R AH Z", "nue": "N UW EY", "yorimasa": "Y OW R IY M AA S AA", "hayata": "HH AA Y AA T AA", "shishio": "SH IY SH IY OW", "tanuki": "T AH N UW K IY", "hoichi": "HH OW IY CH IY", "benkei": "B EH N K EY", "benkei's": "B EH N K EY Z", "kurama": "K UH R AA M AH", "tengu": "T EH NG G UW", "yoshitsune": "Y OW SH IY T S UW N EY", "genghis": "JH EH NG G IH S", "khan": "K AA N", "kyoto": "K IY OW T OW", "shogun": "SH OW G AH N", "shuten": "SH UW T EH N", "doji": "D OW JH IY", "minamoto": "M IY N AA M OW T OW", "oni": "OW N IY", "dojigiri": "D OW JH IY G IY R IY", "demon's": "D IY M AH N Z", "mio": "M IY OW", "masakado": "M AA S AA K AA D OW", "taira": "T AY R AH", "ibaraki": "IY B AA R AA K IY", "tamamo": "T AA M AA M OW", "sessho": "S EH SH OW", "yasunari": "Y AA S UW N AA R IY", "nasu": "N AA S UW", "diviner": "D IH V AY N ER", "takeru": "T AA K EH R UW", "yamato": "Y AA M AA T OW", "kumaso": "K UW M AA S OW", "susanoo": "S UW S AA N OW OW", "izumo": "IY Z UW M OW", "orochi": "AO R OW CH IY", "kushinada": "K UW SH IY N AA D AH", "kusanagi": "K UW S AA N AA G IY", "amaterasu": "AA M AA T EH R AA S UW", "sak": "S AA K EY", "aah": "AA", "anymo": "EH N IY M OW", "ishbi": "IH SH B AY", "benob": "B IY N AA B", "sibbecai": "S IH B AH K AY", "elhanan": "EH L HH EY N AH N", "saph": "S AE F",
         "abishai": "AH B IH SH AY", "gath": "G AE TH", "spearhead": "S P IH R HH EH D", "selah": "S IY L AH", "sackcloth": "S AE K K L AO TH", "nineveh": "N IH N AH V AH", "jonah": "JH OW N AH", "ewwww": "IY UW", "tarshish": "T AA R SH IH SH", "balaam": "B EY L AH M",
         "balak": "B EY L AE K", "toby": "T OW B IY", "goliath's": "G AH L AY AH TH S", "philistines": "F IH L AH S T IY N Z",
         "gideon": "G IH D IY AH N", "gideon's": "G IH D IY AH N Z", "gideo": "G IH D IY OW", "midianites": "M IH D IY AH N AY T S", "manasseh": "M AH N AE S AH", "winepress": "W AY N P R EH S", "threshing": "TH R EH SH IH NG",
         "punchlines": "P AH N CH L AY N Z", "punchline": "P AH N CH L AY N", "rowley": "R AW L IY", "godfrey": "G AA D F R IY", "troublemaker": "T R AH B AH L M EY K ER", "peirce": "P ER S", "wimpy": "W IH M P IY", "gina": "JH IY N AH", "dork": "D AO R K", "amulet": "AE M Y AH L AH T", "netflix": "N EH T F L IH K S", "spinoff": "S P IH N AO F", "esther": "EH S T ER", "esther's": "EH S T ER Z", "mordecai": "M AO R D AH K AY", "haman": "HH EY M AH N", "haman's": "HH EY M AH N Z", "scepter": "S EH P T ER", "renée": "R AH N EY", "renee": "R AH N EY", "blabey": "B L EY B IY", "kinney": "K IH N IY", "poptropica": "P AA P T R AA P IH K AH", "tui": "T UW IY", "kazu": "K AA Z UW", "kibuishi": "K IH B UW IY SH IY", "pilkey": "P IH L K IY", "telgemeier": "T EH L G AH M AY ER", "peirce": "P ER S", "dyslexia": "D IH S L EH K S IY AH", "adhd": "EY D IY EY CH D IY", "jeopardy": "JH EH P ER D IY", "scholastic": "S K AH L AE S T IH K", "dav": "D AE V", "jesus's": "JH IY Z AH S IH Z", "galilee": "G AE L AH L IY", "roost": "R UW S T", "bludworth": "B L AH D W ER TH", "clear's": "K L IH R Z", "clothesline": "K L OW DH Z L AY N", "lewton's": "L UW T AH N Z", "tod's": "T AA D Z", "lewton": "L UW T AH N", "tod": "T AA D", "nika": "N IY K AH", "kaido's": "K AY D OW Z", "rooftop": "R UW F T AA P", "shrivels": "SH R IH V AH L Z"}
IPA = {"/ˈɪʃbaɪ ˈbiːnɒb/": "ishbi benob", "/ˈsɪbəkaɪ/": "sibbecai", "/ɛlˈheɪnən/": "elhanan"}
def words_of(say):
    for k, v in IPA.items(): say = say.replace(k, v)
    say = re.sub(r"\[[^\]]*\]", " ", say).replace("TWENTY-FOUR", "twenty four").replace("-", " ")
    return [w for w in re.findall(r"[a-z']+", say.lower()) if w.strip("'")]
E = json.load(open(lines_p)); _td = os.path.basename(out.rstrip("/")); L = [l for l in E["lines"] if l["who"] == who and l.get("take", E.get("takes", {}).get(who, _td)) == _td]
script = [(w, l["id"]) for l in L for w in words_of(l["say"])]
mp = get_model_path(); have = {}
for line in open(os.path.join(mp, "en-us", "cmudict-en-us.dict")):
    w, _, p = line.strip().partition(" "); have.setdefault(w, p)
miss = sorted({w for w, _ in script if w not in have and w not in EXTRA})
if miss: sys.exit("missing pronunciations: " + ", ".join(miss))
dic = os.path.join(out, "align.dict")
with open(dic, "w") as f:
    for w in sorted({w for w, _ in script}): f.write(f"{w} {EXTRA.get(w) or have[w]}\n")
SR = 16000; raw = subprocess.run(["ffmpeg", "-v", "error", "-i", take, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
d = Decoder(hmm=os.path.join(mp, "en-us", "en-us"), dict=dic, lm=None, loglevel="FATAL", beam=1e-100, wbeam=1e-80, pbeam=1e-100)
d.set_align_text(" ".join(w for w, _ in script)); d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [(s.word, s.start_frame * .01, (s.end_frame + 1) * .01) for s in d.seg() if s.word not in ("<sil>", "<s>", "</s>", "(NULL)") and not s.word.startswith("[")]
if 0 < len(segs) < len(script) and [w for w, *_ in segs] == [w for w, _ in script[:len(segs)]]:  # trailing words (a scream, a cut-off) missed: give them the rest of the voiced audio
    y0 = np.frombuffer(raw, "<i2").astype(np.float64) / 32768; env = np.convolve(np.abs(y0), np.ones(160) / 160, "same"); on = np.where(env > env.max() * .05)[0]; a0 = segs[-1][2]; a1 = max(a0 + .3, on[-1] / SR)
    rest = [w for w, _ in script[len(segs):]]; step = (a1 - a0) / len(rest); segs += [(w, a0 + k * step, a0 + (k + 1) * step) for k, w in enumerate(rest)]
if len(segs) != len(script):
    if len({l for _, l in script}) > 1: sys.exit(f"aligned {len(segs)} of {len(script)} words: alignment failed")
    # single line: spread the words over the voiced span instead
    y0 = np.frombuffer(raw, "<i2").astype(np.float64) / 32768; env = np.convolve(np.abs(y0), np.ones(160) / 160, "same"); on = np.where(env > env.max() * .05)[0]
    a0, a1 = on[0] / SR, on[-1] / SR; ws = [w for w, _ in script]; tot = sum(len(w) + 1 for w in ws); acc = 0; segs = []
    for w in ws: s0 = a0 + (a1 - a0) * acc / tot; acc += len(w) + 1; segs.append((w, s0, a0 + (a1 - a0) * acc / tot))
per = {}
for (w, lid), (_, a, b) in zip(script, segs): per.setdefault(lid, []).append([w, a, b])
ids = [l["id"] for l in L]; y = np.frombuffer(raw, "<i2").astype(np.float64) / 32768
# hi-res source for the clips
SR2 = 44100; y2 = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", take, "-ac", "1", "-ar", str(SR2), "-f", "s16le", "-"], capture_output=True, check=True).stdout, "<i2").astype(np.float64) / 32768
def quiet_point(a, b):  # quietest 50 ms window between a and b (seconds)
    if b - a < .06: return (a + b) / 2
    best, bt = 1e9, (a + b) / 2
    for t in np.arange(a, b - .05, .01):
        e = np.mean(y[int(t * SR):int((t + .05) * SR)] ** 2)
        if e < best: best, bt = e, t + .025
    return bt
cuts = [max(0, per[ids[0]][0][1] - .15)] + [quiet_point(per[ids[i]][-1][2], per[ids[i + 1]][0][1]) for i in range(len(ids) - 1)] + [min(len(y) / SR, per[ids[-1]][-1][2] + .4)]
_pk = max(np.sqrt(np.mean(y[k:k + SR // 25] ** 2)) for k in range(0, len(y) - SR // 25, SR // 25))
_lv = lambda t: 20 * np.log10(np.sqrt(np.mean(y[max(0, int((t - .025) * SR)):int((t + .025) * SR)] ** 2) + 1e-12) / _pk)
for i in range(1, len(cuts) - 1):  # JP23: a bad alignment cut "villain" in half. A cut must sit in silence.
    if _lv(cuts[i]) > -28:
        near = sorted((abs(o), cuts[i] + o) for o in np.arange(-.8, .8, .01) if 0 < cuts[i] + o < len(y) / SR and _lv(cuts[i] + o) < -34)
        print(f"!!! CUT INSIDE SOUND between {ids[i-1]} and {ids[i]} at {cuts[i]:.2f}s ({_lv(cuts[i]):.0f} dB)" + (f", moved to {near[0][1]:.2f}s: check both clips and fix their word times by hand" if near else ": no silence near, cut by hand"))
        if near: cuts[i] = near[0][1]
words = {}
for i, lid in enumerate(ids):
    a, b = cuts[i], cuts[i + 1]
    # trim leading/trailing silence inside [a, b] but keep breaths short
    seg = y2[int(a * SR2):int(b * SR2)]; env = np.convolve(np.abs(seg), np.ones(441) / 441, "same"); thr = env.max() * .03
    on = np.where(env > thr)[0]; s0 = max(0, on[0] - int(.06 * SR2)); s1 = min(len(seg), on[-1] + int(.12 * SR2)); clip = seg[s0:s1].copy()
    f = int(.008 * SR2); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR2), "-ac", "1", "-i", "-", os.path.join(out, lid + ".wav")], input=(clip * 32767).astype("<i2").tobytes(), check=True)
    off = a + s0 / SR2; words[lid] = [[w, round(st - off, 3), round(en - off, 3)] for w, st, en in per[lid]]
    print(f"{lid} {len(clip) / SR2:5.2f}s  {' '.join(w for w, _, _ in per[lid])[:70]}")
json.dump(words, open(os.path.join(out, "words.json"), "w"))
