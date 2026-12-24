"""Write wf05/storyboard.json.

Narration comes from beats.py (the script's source of truth, which also writes script-table.md through build.py);
this file only adds, per beat id, the scene, its parameters, the story year for the ruler, the palette ("rise" = bright
notebook page, "fall" = dark chalkboard; the illustrated-style test) and pronunciation respellings.
Numbers on screen come from data.json (built from data.csv).

    python3 make_storyboard.py
"""
import importlib.util, json, pathlib, re
H = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("beats", H / "beats.py"); bm = importlib.util.module_from_spec(spec); spec.loader.exec_module(bm)
D = json.loads((H / "data.json").read_text()); DV = D["derived"]; F = D["fact"]; FI = {f["fy"]: f for f in D["fin"]}
TX = {b[0]: b[1] for b in bm.BEATS if not isinstance(b, str)}
def fr(bid, phrase, off=0.0):
    """Where a phrase starts in a beat's narration, as a fraction of its length: reveals land roughly when the words are said."""
    i = TX[bid].find(phrase); assert i >= 0, (bid, phrase); return round(max(0.0, i / len(TX[bid]) + off), 3)

# Kokoro (en-us) respellings: the subtitles keep the real spelling, the voice reads the respelling.
SAY = {"GLAS": "Glass", "BCCI": "B C C I", "FIFA": "Fee-fa", "US": "U S", "Tynker": "Tinker", "Byju's Alpha": "Byju's Alpha"}

# Kokoro reads "47.5" as "forty-seven. five" and "17,500" as "seventeen, five hundred" (checked for wf01), so every decimal
# and every comma-grouped number is written out in words for the voice. Years 1800-1999 are said as pairs.
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" and " + words(n % 100) if n % 100 else "")
    for div, name in ((10**9, "billion"), (10**6, "million"), (1000, "thousand")):
        if n >= div: r = n % div; return words(n // div) + " " + name + ((" and " if r < 100 else ", ") + words(r) if r else "")
def spoken(s):
    s = re.sub(r"\b(\d+)\.(\d+)\b", lambda m: words(int(m.group(1))) + " point " + " ".join(ONES[int(c)] for c in m.group(2)), s)
    s = re.sub(r"\b\d{1,3}(?:,\d{3})+\b", lambda m: words(int(m.group(0).replace(",", ""))), s)
    s = re.sub(r"\b(1[89])(\d\d)\b", lambda m: words(int(m.group(1))) + " " + (words(int(m.group(2))) if int(m.group(2)) >= 10 else "oh " + ONES[int(m.group(2))]), s)
    return s
V = {   # beat id: (scene, params, story year, palette, sfx)
 "b01": ("split", {"hi": "$22bn", "lo": "$0", "loAt": fr("b01", "written down")}, 2022, "rise", [[0.05, "hit"]]),
 "b02": ("teaser", {"inAt": fr("b02", "for every 100"), "outAt": fr("b02", "spent 258"), "loanAt": fr("b02", "and borrowed"), "lateAt": fr("b02", "Then its accounts"), "courtAt": fr("b02", "moved into the courts"),
                    "per100": FI["FY2022"]["spend_per_100"]}, 2022, "rise", []),
 "b03": ("title", {"kicker": "CASE 05", "title": ["Byju's: how a $22 billion", "startup was written", "down to zero"], "sub": "and what is left of it today"}, 2024, "rise", []),
 "b04": ("bullets", {"head": "Six steps", "px": 44, "items": ["The rise", "The money", "The paperwork", "The markdowns", "The courts", "What is left"],
                     "note": "Several cases are still being fought: we only say what courts, filings and the companies have said."}, 2026, "rise", []),
 "b05": ("classroom", {"stadAt": fr("b05", "by one account"), "tabAt": fr("b05", "The company behind"), "appAt": fr("b05", "In August 2015"), "n": F["stadium_students"]}, 2011, "rise", []),
 "b06": ("users", {"a1": fr("b06", "By early 2021"), "a2": fr("b06", "By March 2022"), "u1": F["users_early2021_m"], "p1": F["paying_early2021_m"], "u2": F["users_2022_m"]}, 2021, "rise", []),
 "b07": ("rocket", {"mode": "rise", "upto": 4, "ats": [fr("b07", "A funding round"), fr("b07", "Late 2020"), fr("b07", "June 2021"), fr("b07", "October 2021")]}, 2021, "rise", []),
 "b08": ("rocket", {"mode": "rise", "upto": 5, "from": 4, "ats": [0, 0, 0, 0, 0.05], "peak": True, "noteAt": fr("b08", "That made it")}, 2022, "rise", [[0.1, "hit"]]),
 "b09": ("stadium", {"shirtAt": fr("b09", "In 2019"), "ballAt": fr("b09", "In March 2022")}, 2019, "rise", []),
 "b10": ("shopping", {"ats": [fr("b10", "Aakash"), fr("b10", "Epic"), fr("b10", "Tynker")], "quoteAt": fr("b10", "The founder later")}, 2021, "rise", []),
 "b11": ("loan", {"bagAt": 0.05, "lendAt": fr("b11", "sold on to"), "agentAt": fr("b11", "Their agent")}, 2021, "rise", []),
 "b12": ("spend", {"ats": [fr("b12", "In the year to March 2020"), fr("b12", "The next year"), fr("b12", "In the year to March 2022")], "usdAt": fr("b12", "In dollars")}, 2022, "rise", []),
 "b13": ("spend", {"ats": [-1, -1, -1], "promo": True, "promoAt": fr("b13", "advertising and production")}, 2022, "rise", []),
 "b14": ("multiple", {"at": 0.05, "towerAt": fr("b14", "22 billion dollars was"), "noteAt": fr("b14", "A price like")}, 2022, "rise", []),
 "b15": ("dusk", {"lawAt": fr("b15", "Under Indian"), "fyAt": fr("b15", "Byju's results")}, 2022, "fall", []),
 "b16": ("quote", {"head": "Byju's, on its results for the year to March 2021", "quote": {"lines": ["…almost 40 per cent of the revenue", "was deferred to subsequent years."],
            "who": "Think & Learn (Byju's), company statement", "where": "as reported by Business Today, 14 Sep 2022 · new revenue recognition 'as advised by its auditors'", "px": 46}}, 2022, "fall", []),
 "b17": ("defaults", {"docAt": 0.03, "ats": [fr("b17", "no audited accounts"), fr("b17", "missing quarterly"), fr("b17", "and a subsidiary")]}, 2022, "fall", []),
 "b18": ("timeline", {"events": [{"d": "24 NOVEMBER 2022", "t": "Time to fix them runs out", "s": "cure period ends, defaults uncured"},
                                  {"d": "6 JANUARY 2023", "t": "Lenders wait longer", "s": "7th amendment: no notice before 10 Feb"},
                                  {"d": "3 MARCH 2023", "t": "Notice of default", "s": "lenders' agent takes control of Byju's Alpha"}], "hl": [2],
            "ats": [0.02, fr("b18", "then waited"), fr("b18", "On the 3rd")], "src": "Delaware Supreme Court, Ravindran v. GLAS Trust, No. 463, 2023, decided 23 Sep 2024 (background facts)"}, 2023, "fall", []),
 "b19": ("board", {"audAt": fr("b19", "its auditor"), "invAt": fr("b19", "That same month")}, 2023, "fall", []),
 "b20": ("late", {"ats": [0.02, 0.06, fr("b20", "Those accounts were finally"), fr("b20", "And the accounts for the year to March 2023")], "formAt": fr("b20", "In October 2026")}, 2026, "fall", []),
 "b21": ("rocket", {"mode": "fall", "marks": [0, 1, 2], "ats": [fr("b21", "in late 2022"), fr("b21", "8.4 billion"), fr("b21", "about 1 billion")]}, 2023, "fall", []),
 "b22": ("rocket", {"mode": "fall", "marks": [0, 1, 2, 3], "ats": [-1, -1, -1, 0.05], "pctAt": fr("b22", "99 percent"), "noteAt": fr("b22", "Some of its investors")}, 2024, "fall", []),
 "b23": ("zero", {"bAt": fr("b23", "A BlackRock fund"), "pAt": fr("b23", "And in June 2024"), "qAt": fr("b23", "because of what"), "peakAt": fr("b23", "That stake had")}, 2024, "fall", [[0.3, "hit"]]),
 "b24": ("court", {"mode": "us", "c11At": fr("b24", "filed for bankruptcy"), "quoteAt": fr("b24", "Delaware's Supreme Court")}, 2024, "fall", []),
 "b25": ("court", {"mode": "alpha", "at": 0.02, "rulingAt": fr("b25", "In February 2025"), "denyAt": fr("b25", "Byju's founders deny")}, 2025, "fall", []),
 "b26": ("india", {"shirtAt": 0.02, "claimAt": fr("b26", "said it was owed"), "admitAt": fr("b26", "On the 16th")}, 2024, "fall", []),
 "b27": ("quote", {"head": "Supreme Court of India · 23 October 2024 · insolvency reopened", "quote": {"lines": ["…the NCLT cannot be considered", "a post office that merely puts a", "stamp on the withdrawal application", "submitted by the parties…"],
            "who": "Supreme Court of India", "where": "GLAS Trust Company LLC v. Byju Raveendran & Ors., Civil Appeal No. 9986 of 2024", "px": 44},
            "foot": ["2 Aug 2024: appeals tribunal (NCLAT) accepts the settlement and closes the case · 23 Oct 2024: set aside", ""], "footAt": 0.03}, 2024, "fall", []),
 "b28": ("claims", {"at": fr("b28", "admits claims"), "glasAt": fr("b28", "114 billion"), "bcciAt": fr("b28", "The cricket debt")}, 2026, "fall", []),
 "b29": ("today", {"empAt": 0.02, "staffAt": fr("b29", "In October 2026"), "dueAt": fr("b29", "And bids")}, 2026, "fall", []),
 "b30": ("path", {"at": 0.03, "fallAt": fr("b30", "Then the marks")}, 2024, "fall", []),
 "b31": ("bullets", {"head": "Limits", "px": 32, "items": ["Valuations: funding-round prices or investors' own marks, not market prices",
            "The zero: two investors' write-downs (a BlackRock fund, Prosus), not a sale", "Rupees: consolidated accounts as reported; 1 crore = 10 million",
            f"Dollars: about, at each fiscal year's average rate (FRED; FY2022 ₹{FI['FY2022']['fx']:.1f} per $)", "The founders dispute much of the lenders' case; courts have not finished"]}, 2026, "fall", []),
 "b32": ("bullets", {"head": "Three things", "px": 38, "items": [f"It spent far more than it earned: ₹{FI['FY2022']['spend_per_100']} out for every ₹100 in (FY2022)",
            "The $1.2bn loan needed accounts on time; they came late", f"A ₹{DV['bcci_bn_inr']:.1f}bn bill opened the insolvency; lenders hold {F['glas_vote_pct']:.0f}%+ of the votes"]}, 2026, "fall", []),
 "b33": ("split", {"hi": "$22bn", "lo": "$0", "loAt": 0.35, "reprise": True}, 2024, "fall", []),
 "b34": ("endcard", {}, 2026, "fall", []),
}

OUT, chapter = [], ""
for b in bm.BEATS:
    if isinstance(b, str): chapter = b[3:]; continue
    bid, text, visual = b
    scene, p, yr, pal, sfx = V[bid]
    p = dict(p, pal=pal)
    say = text
    for k, v in SAY.items(): say = re.sub(r"(?<![\w-])" + re.escape(k) + r"(?![\w-])", v, say)
    say = spoken(say)
    beat = {"id": bid, "chapter": "" if bid in ("b01", "b02", "b03") else chapter, "scene": scene, "p": p, "yr": yr, "text": text, "visual": visual.split("`: ", 1)[-1]}
    if say != text: beat["say"] = say
    if sfx: beat["sfx"] = sfx
    if bid == "b03": beat["gap"] = 0.8
    OUT.append(beat)
missing = set(V) - {b["id"] for b in OUT}; assert not missing, missing
extra = {b["id"] for b in OUT} - set(V); assert not extra, extra
sb = {"episode": "wf05", "title": "Byju's: How a $22 Billion Startup Was Written Down to Zero", "case": "CASE 05 · BYJU'S",
      "voice": "am_puck", "lang": "en-us", "speed": 1.1, "gap": 0.5, "tail": 11, "beats": OUT}
(H / "storyboard.json").write_text(json.dumps(sb, indent=1, ensure_ascii=False))
print(len(OUT), "beats", sum(len(b["text"].split()) for b in OUT), "words")
for b in OUT:
    if "say" in b and any(ch.isdigit() for ch in re.sub(r"\b(19|20)\d\d\b|\b\d+(st|th|nd|rd)\b", "", b["say"])): print("digits left:", b["id"], re.findall(r"\S*\d\S*", b["say"]))
