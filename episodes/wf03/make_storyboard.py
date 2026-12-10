"""Write wf03/storyboard.json.

Narration comes from beats.py (the script's source of truth, which also writes script-table.md through build.py);
this file only adds, per beat id, the scene, its parameters, the story year for the ruler, and pronunciation respellings.
Numbers on screen come from data.json (built from data.csv).

    python3 make_storyboard.py
"""
import importlib.util, json, pathlib, re
H = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("beats", H / "beats.py"); bm = importlib.util.module_from_spec(spec); spec.loader.exec_module(bm)
D = json.loads((H / "data.json").read_text()); DV = D["derived"]; DL = D["deal"]; TD = D["today"]
Y = {d["y"]: d for d in D["years"]}
TX = {b[0]: b[1] for b in bm.BEATS if not isinstance(b, str)}
def fr(bid, phrase, off=0.0):
    """Where a phrase starts in a beat's narration, as a fraction of its length: reveals land roughly when the words are said."""
    i = TX[bid].find(phrase); assert i >= 0, (bid, phrase); return round(max(0.0, i / len(TX[bid]) + off), 3)

# Kokoro (en-us) respellings: the subtitles keep the real spelling, the voice reads the respelling.
SAY = {"Elop's": "Ee-lop's", "Elop": "Ee-lop", "Lumia": "Loo-mia", "Asha": "Ah-sha", "HMD": "H M D", "FIH": "F I H", "S60": "S sixty",
       "Ballmer": "Bawlmer", "Symbian": "Simbian", "Engadget": "En-gadget", "open-source": "open source", "ten-year": "ten year",
       "Nokia-branded": "Nokia branded", "Alcatel Lucent": "Alcatel Loo-sent", "tyres": "tires", "licence": "license", "centres": "centers",
       "mid-2000s": "mid two thousands", "Foxconn": "Fox-con", "1990s": "nineteen nineties"}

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

SRC20F = "Nokia annual reports (20-F), SEC EDGAR"
V = {   # beat id: (scene, params, story year, sfx)
 "b01": ("coldopen", {"hi": f"~€{round(DV['peak_bn'], -1):.0f}bn", "lo": f"€{DL['total']:.1f}bn"}, 2000, [[0.05, "hit"]]),
 "b02": ("teaser", {"phoneAt": fr("b02", "The phones"), "barsAt": fr("b02", "Our numbers")}, 2015, []),
 "b03": ("title", {"kicker": "CASE 03", "title": ["Nokia: how a €300 billion", "phone giant sold its phones", "for €5.4 billion"], "sub": "and why the company itself is still here"}, 2013, []),
 "b04": ("bullets", {"head": "A chain of decisions", "px": 42, "items": ["The rise to the top", "Smartphones, before the iPhone", "The iPhone and Android years",
                     "The burning platform", "The sale, and what Microsoft did with it", "What Nokia is today"]}, 2026, []),
 "b05": ("timeline", {"events": [{"d": "1865", "t": "A wood pulp mill", "s": "beside the Nokia river, Finland"},
                                  {"d": "1967", "t": "Nokia Corporation", "s": "merged with rubber and cable works"},
                                  {"d": "LATE 1990s", "t": "Phones and networks", "s": "almost all of its sales"}], "hl": [2],
                      "ats": [0.02, fr("b05", "The company we know"), fr("b05", "By the late 1990s")], "src": "Nokia 20-F for 2003 (history); Nokia Annual Report 1998 (business groups)"}, 1990, []),
 "b06": ("phones1998", {"market": 163, "units": Y[1998]["units"], "litAt": 0.02, "bigAt": fr("b06", "It said that made it"), "quoteAt": fr("b06", "a position Nokia")}, 1998, [[0.6, "tick"]]),
 "b07": ("nchart", {"to": 2000, "gat": fr("b07", "78.5"), "gspan": 0.35, "mvAt": 9, "labels": [[1998, "units"], [1999, "units"], [2000, "units"], [1998, "share"], [2000, "share"]],
                    "card": ["net sales", "€13.3bn → €30.4bn", "1998 → 2000 (Annual Report 1998; 20-F 2003)"], "cardAt": fr("b07", "Net sales")}, 2000, []),
 "b08": ("nchart", {"to": 2000, "from": 2000, "mvAt": 0.05, "peak": True, "peakAt": fr("b08", "At its highest"), "labels": [[1998, "units"], [1999, "units"], [2000, "units"]],
                    "card": ["2000", "~10x its sales", f"~€{DV['peak_bn']:.0f}bn value vs €{Y[2000]['sales']:.1f}bn net sales"], "cardAt": fr("b08", "About ten times")}, 2000, [[0.5, "hit"]]),
 "b09": ("nchart", {"to": 2002, "from": 2000, "gat": 0.08, "gspan": 0.3, "labels": [[2001, "mvl"], [2001, "share"], [2002, "share"]], "hl": [2001]}, 2001, []),
 "b10": ("nchart", {"to": 2008, "from": 2002, "gat": 0.05, "gspan": 0.6, "labels": [[2005, "units"], [2007, "units"], [2008, "units"], [2008, "share"]], "hl": [2008],
                    "card": ["2007", f"€{Y[2007]['op']:.2f}bn", "record operating profit (20-F 2008)"], "cardAt": fr("b10", "when Nokia's operating")}, 2008, []),
 "b11": ("bars", {"head": "Nokia smartphones shipped", "kicker": "what Nokia called 'converged devices'", "max": 50,
                  "bars": [{"v": Y[2005]["smart"], "txt": f"{Y[2005]['smart']}m", "label": "2005", "sub": "Nokia 20-F 2005"}, {"v": Y[2006]["smart"], "txt": f"{Y[2006]['smart']:.0f}m", "label": "2006", "sub": "the year before the iPhone", "hot": True}],
                  "ats": [fr("b11", "In 2005"), fr("b11", "In 2006")], "foot": "Nokia 20-F for 2005 ('28.5 million smartphones') and 2006 ('39 million converged devices')."}, 2006, []),
 "b12": ("symbian", {"stackAt": 0.02, "licAt": fr("b12", "Nokia licensed"), "cardAt": fr("b12", "By Nokia's own"), "pct": 50}, 2007, []),
 "b13": ("rivals", {"appleAt": fr("b13", "In June 2007"), "androidAt": fr("b13", "The next year")}, 2007, []),
 "b14": ("nchart", {"to": 2007, "from": 2002, "mvAt": 0.05, "gat": 0.02, "gspan": 0.25, "labels": [[2002, "mvh"], [2007, "mvh"]], "hl": [2007]}, 2007, []),
 "b15": ("bars", {"head": "Nokia's share of smartphones sold, its own estimate", "max": 60,
                  "bars": [{"v": D["smart_share"]["2007"], "txt": f"{D['smart_share']['2007']:.0f}%", "label": "2007", "sub": f"{Y[2007]['smart']}m smartphones"},
                           {"v": D["smart_share"]["2008"], "txt": f"{D['smart_share']['2008']:.0f}%", "label": "2008", "sub": f"{Y[2008]['smart']}m smartphones", "hot": True}],
                  "ats": [fr("b15", "fell from"), fr("b15", "to 38")], "foot": "Nokia 20-F for 2008: smartphone (converged device) market share 52% in 2007, 38% in 2008; volumes 60.5m and 60.6m."}, 2008, []),
 "b16": ("timeline", {"events": [{"d": "DECEMBER 2008", "t": "Nokia buys all of Symbian Ltd", "s": "the company behind Symbian OS"},
                                  {"d": "2008-2009", "t": "The Symbian Foundation", "s": "software for every maker, royalty free"}], "hl": [1],
                      "ats": [0.02, fr("b16", "and set up")], "src": "Nokia 20-F for 2008"}, 2008, []),
 "b17": ("nchart", {"to": 2009, "from": 2008, "gat": 0.05, "gspan": 0.2, "labels": [[2008, "units"], [2009, "units"], [2009, "mvl"]], "hl": [2009],
                    "card": ["operating profit", f"€{Y[2007]['op']:.1f}bn → €{Y[2009]['op']:.1f}bn", f"2007 → 2009; net sales €{Y[2007]['sales']:.1f}bn → €{Y[2009]['sales']:.1f}bn"], "cardAt": fr("b17", "Net sales")}, 2009, []),
 "b18": ("timeline", {"events": [{"d": "2008-2010", "t": "President, Microsoft Business Division", "s": "Stephen Elop"},
                                  {"d": "21 SEPTEMBER 2010", "t": "Nokia's chief executive", "s": "hired from Microsoft"}], "hl": [1],
                      "ats": [0.05, 0.3], "src": "Nokia 20-F for 2010 (board and management biographies; service contract)"}, 2010, []),
 "b19": ("quote", {"head": "8 February 2011 · Stephen Elop to Nokia staff", "quote": {"lines": ["We too, are standing on a “burning platform” …", "The first iPhone shipped in 2007,", "and we still don’t have a product", "that is close to their experience."],
                   "who": "Stephen Elop, President and CEO, Nokia", "where": "internal memo, as published by Engadget (8 Feb) and The Wall Street Journal (9 Feb 2011)", "px": 44, "hot": [0]},
                   "foot": ["a memo to staff, leaked to the press; not a Nokia filing"], "footAt": 0.05}, 2011, [[0.1, "hit"]]),
 "b20": ("jump", {"jumpAt": fr("b20", "Nokia announced"), "cardAt": fr("b20", "and Nokia expected"), "more": 150}, 2011, []),
 "b21": ("bars", {"head": "Nokia's smartphone unit: devices sold", "kicker": "Smart Devices (Symbian, MeeGo and, from late 2011, Lumia with Windows Phone)", "max": 120,
                  "bars": [{"v": Y[2010]["smart"], "txt": f"{Y[2010]['smart']}m", "label": "2010"}, {"v": Y[2011]["smart"], "txt": f"{Y[2011]['smart']}m", "label": "2011"},
                           {"v": Y[2012]["smart"], "txt": f"{Y[2012]['smart']}m", "label": "2012", "hot": False, "part": {"v": D["lumia_2012"], "txt": f"{D['lumia_2012']}m", "label": "Lumia (Windows Phone)"}}],
                  "x1": 1300, "ats": [fr("b21", "103.6"), fr("b21", "77.3"), fr("b21", "35.1")], "partAt": fr("b21", "Only 13.4"),
                  "foot": "Nokia 20-F for 2011 and 2012: Smart Devices volumes; 13.4 million Lumia devices shipped in 2012."}, 2012, []),
 "b22": ("nchart", {"to": 2012, "from": 2009, "gat": 0.03, "gspan": 0.3, "labels": [[2010, "share"], [2011, "share"], [2012, "share"]], "hl": [2011, 2012],
                    "card": ["operating loss", f"−€{-Y[2011]['op']:.2f}bn, −€{-Y[2012]['op']:.2f}bn", "2011 and 2012 (20-F 2012)"], "cardAt": fr("b22", "The company lost")}, 2012, []),
 "b23": ("nchart", {"to": 2012, "from": 2012, "labels": [[2012, "mvl"]], "hl": [2012]}, 2012, [[0.4, "hit"]]),
 "b24": ("deal", {"ats": [fr("b24", "Microsoft would pay"), fr("b24", "and 1.65"), fr("b24", "5.44 billion euros in all"), fr("b24", "More than")], "low": DV["low2012_bn"]}, 2013, [[0.05, "hit"]]),
 "b25": ("split", {"mode": "to", "at": fr("b25", "the smartphones"), "footAt": fr("b25", "Those operations"), "sales": DL["sales of operations sold 2012"], "nsn": DL["Siemens stake in NSN"]}, 2013, []),
 "b26": ("split", {"mode": "stays", "outAt": 0.02, "elopAt": fr("b26", "Elop stepped"), "sales": DL["sales of operations sold 2012"], "nsn": DL["Siemens stake in NSN"]}, 2013, []),
 "b27": ("quote", {"head": "2 September 2013 · Microsoft's chief executive", "quote": {"lines": ["It's a bold step into the future –", "a win-win for employees, shareholders", "and consumers of both companies."],
                   "who": "Steve Ballmer, chief executive, Microsoft", "where": "Microsoft and Nokia joint press release, 2 September 2013", "px": 46},
                   "foot": [f"closed 25 April 2014 · Nokia's gain on the sale: €{DL['Nokia gain on sale']:.2f}bn", "Nokia 20-F for 2014"], "footAt": fr("b27", "The sale closed")}, 2014, []),
 "b28": ("msbooks", {"ats": [0.02, fr("b28", "That counts"), fr("b28", "and 2.1")]}, 2014, []),
 "b29": ("quote", {"head": "8 July 2015 · Microsoft, on its phone business", "quote": {"lines": ["the future prospects for the", "Phone Hardware segment are below", "original expectations"],
                   "who": "Microsoft Corporation", "where": "Form 8-K, 8 July 2015", "px": 50},
                   "foot": [f"${DL['Microsoft impairment 2015']:.1f}bn written down: goodwill and other assets (10-K, fiscal 2015)", f"and up to {DL['Microsoft jobs 2015']:,.0f} jobs cut, mostly in phones"], "footAt": fr("b29", "It wrote down")}, 2015, []),
 "b30": ("figures", {"head": "May 2016", "items": [{"big": f"${DL['feature phones sold 2016'] * 1000:.0f}m", "small": "basic phones sold to FIH Mobile (Foxconn) and HMD Global", "hot": True},
                                                  {"big": f"~${DL['Microsoft charge 2016'] * 1000:.0f}m", "small": "another impairment and restructuring charge"},
                                                  {"big": f"{DL['Microsoft jobs 2016']:,.0f}", "small": "more jobs cut (up to), 1,350 of them in Finland"}],
                     "ats": [fr("b30", "It sold"), fr("b30", "The same month"), fr("b30", "and cut up to")], "src": "Microsoft press release, 18 May 2016; Microsoft 8-K, 25 May 2016"}, 2016, []),
 "b31": ("bars", {"head": "The phone business, in Microsoft's dollars", "max": 10.5,
                  "bars": [{"v": DL["Microsoft purchase price"], "txt": f"${DL['Microsoft purchase price']:.1f}bn", "label": "recorded", "sub": "April 2014"},
                           {"v": DL["Microsoft impairment 2015"], "txt": f"${DL['Microsoft impairment 2015']:.1f}bn", "label": "written down", "sub": "quarter to June 2015", "hot": True},
                           {"v": DL["feature phones sold 2016"], "txt": f"${DL['feature phones sold 2016'] * 1000:.0f}m", "label": "basic phones sold on", "sub": "May 2016"}],
                  "ats": [fr("b31", "9.5 billion"), fr("b31", "7.5 billion"), fr("b31", "and the basic")], "foot": "Microsoft 10-K for fiscal 2014 and 2015; Microsoft press release, 18 May 2016. Not converted to euros."}, 2016, []),
 "b32": ("today", {"at": fr("b32", "In 2025"), "alAt": fr("b32", "After buying out")}, 2025, []),
 "b33": ("timeline", {"events": [{"d": "2016", "t": "HMD: Nokia phones, 10 years", "s": "exclusive licence, phones and tablets"},
                                  {"d": "AUGUST 2023", "t": "Licence to end by Mar 2026", "s": "amended"},
                                  {"d": "OCTOBER 2025", "t": "Basic phones only, to 2029", "s": "limited countries, to March 2029"}], "hl": [2],
                      "ats": [0.02, fr("b33", "In 2023"), fr("b33", "In October 2025")], "src": "Nokia 20-F for 2025 (related parties: HMD Global Oy)"}, 2026, []),
 "b34": ("nchart", {"to": 2013, "from": 1997, "gat": 0.02, "gspan": 0.35, "labels": [[2008, "units"], [2000, "mvh"], [2007, "mvh"], [2012, "mvl"], [2008, "share"]]}, 2013, []),
 "b35": ("bars", {"head": "Side by side, in euros", "max": 320,
                  "bars": [{"v": DV["peak_bn"], "txt": f"~€{DV['peak_bn']:.0f}bn", "label": "Peak market value", "sub": "2000, our estimate"},
                           {"v": DV["low2012_bn"], "txt": f"~€{DV['low2012_bn']:.1f}bn", "label": "Lowest market value", "sub": "Q3 2012, our estimate"},
                           {"v": DL["total"], "txt": f"€{DL['total']:.2f}bn", "label": "Agreed by Microsoft", "sub": "2013: phones + patent licence", "hot": True}],
                  "ats": [fr("b35", "The stock market"), fr("b35", "Its low"), fr("b35", "And the price")],
                  "foot": "Market value: quoted share price x shares (Nokia 20-F), all of Nokia. Price: joint press release, 2 Sep 2013."}, 2013, []),
 "b36": ("bullets", {"head": "Limits", "px": 34, "items": ["Market values: our estimates, quoted price range x shares at the start of each year",
                     "They cover all of Nokia, networks included: not like-for-like with the phone sale", "Market shares: Nokia's own estimates; it changed its definition in 2010",
                     "2012 share: an analyst's estimate (Strategy Analytics), quoted by Nokia", "The memo: published by the press, not a filing", "Microsoft's dollars are not converted into euros"]}, 2026, []),
 "b37": ("bullets", {"head": "Three things", "px": 40, "items": ["The world's biggest phone maker, and first in smartphones",
                     "From half of all smartphones (2007) to a sale (2013)", "It survived on the part most people never saw: the networks"]}, 2026, []),
 "b38": ("endcard", {}, 2026, []),
}

OUT, chapter = [], ""
for b in bm.BEATS:
    if isinstance(b, str): chapter = b[3:]; continue
    bid, text, visual = b
    scene, p, yr, sfx = V[bid]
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
sb = {"episode": "wf03", "title": "Nokia: How a €300 Billion Phone Giant Sold Its Phones for €5.4 Billion", "case": "CASE 03 · NOKIA",
      "voice": "am_puck", "lang": "en-us", "speed": 1.1, "gap": 0.5, "tail": 11, "beats": OUT}
(H / "storyboard.json").write_text(json.dumps(sb, indent=1, ensure_ascii=False))
print(len(OUT), "beats", sum(len(b["text"].split()) for b in OUT), "words")
for b in OUT:
    if "say" in b and any(ch.isdigit() for ch in re.sub(r"\b(19|20)\d\d\b|\b\d+(st|th|nd|rd)\b", "", b["say"])): print("digits left:", b["id"], re.findall(r"\S*\d\S*", b["say"]))
