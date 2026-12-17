"""Write wf04/storyboard.json.

Narration comes from beats.py (the script's source of truth, which also writes script-table.md through build.py);
this file only adds, per beat id, the scene, its parameters, the story year for the ruler, and pronunciation respellings.
Numbers on screen come from data.json (built from data.csv).

    python3 make_storyboard.py
"""
import importlib.util, json, pathlib, re
H = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("beats", H / "beats.py"); bm = importlib.util.module_from_spec(spec); spec.loader.exec_module(bm)
D = json.loads((H / "data.json").read_text()); DV = D["derived"]; F = D["fact"]
Y = {d["y"]: d for d in D["years"]}
TX = {b[0]: b[1] for b in bm.BEATS if not isinstance(b, str)}
def fr(bid, phrase, off=0.0):
    """Where a phrase starts in a beat's narration, as a fraction of its length: reveals land roughly when the words are said."""
    i = TX[bid].find(phrase); assert i >= 0, (bid, phrase); return round(max(0.0, i / len(TX[bid]) + off), 3)

# Kokoro (en-us) respellings: the subtitles keep the real spelling, the voice reads the respelling.
SAY = {"94.75 dollars": "ninety-four dollars and seventy-five cents", "1.80 dollars": "one dollar eighty", "SEC": "S E C", "IDC": "I D C", "RPX": "R P X",
       "UK": "U K", "EasyShare": "Easy Share", "Fujifilm's": "Fuji-film's", "Fujifilm": "Fuji-film", "Alaris": "Uh-lair-iss", "Hewlett-Packard": "Hewlett Packard",
       "two-thirds": "two thirds", "Sasson's": "Sasson's", "Chapter 11": "Chapter eleven", "dollars'": "dollars"}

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

bn = lambda v: f"${v:.1f}bn"
V = {   # beat id: (scene, params, story year, sfx)
 "b01": ("coldopen", {"hi": f"~{bn(DV['peak_bn'])}", "lo": f"~${DV['mv_jun2012_m']:.0f}m"}, 1997, [[0.05, "hit"]]),
 "b02": ("teaser", {"cardsAt": fr("b02", "By 2005"), "card2At": fr("b02", "and it was the top"), "barsAt": fr("b02", "Our numbers")}, 2012, []),
 "b03": ("title", {"kicker": "CASE 04", "title": ["Kodak: how the inventor", "of the digital camera fell", "from $31 billion to $60 million"], "sub": "and what is left of it today"}, 2013, []),
 "b04": ("bullets", {"head": "A chain of decisions", "px": 42, "items": ["The film machine", "The camera in the lab", "Protecting film", "Going digital anyway",
                     "The film company that went another way", "The bankruptcy and the patents", "What Kodak is today"]}, 2026, []),
 "b05": ("filmloop", {"loopAt": fr("b05", "The camera was only"), "dates": [["1880", "dry plates, Rochester, N.Y."], ["1888", "the first Kodak camera"]],
                      "quoteAt": fr("b05", "with a promise")}, None, []),
 "b06": ("figures", {"head": "1996, Kodak's best year for sales in our record", "items": [
            {"big": f"${Y[1996]['rev']:.2f}bn", "small": "sales"}, {"big": f"${Y[1996]['ni']:.2f}bn", "small": "net earnings"},
            {"big": f"{Y[1996]['gm']:.1f}%", "small": "gross margin: left after the cost of goods", "hot": True}],
            "ats": [fr("b06", "Kodak sold"), fr("b06", "and made a profit"), fr("b06", "Of every dollar")], "src": "Kodak 10-K for 1996 (statement of earnings) and 10-K for 1997 (five-year summary). Gross margin = (sales - cost of goods sold) / sales."}, 1996, []),
 "b07": ("bars", {"head": "Consumer Imaging, 1999", "kicker": "Kodak's consumer photography segment", "max": 8.5,
            "bars": [{"v": D["ci1999"]["sales"] / 1000, "txt": f"${D['ci1999']['sales'] / 1000:.2f}bn", "label": "sales"},
                     {"v": D["ci1999"]["earn"] / 1000, "txt": f"${D['ci1999']['earn'] / 1000:.2f}bn", "label": "earnings from operations", "sub": f"{DV['ci_margin_1999']:.1f}% of sales", "hot": True}],
            "ats": [fr("b07", "had sales"), fr("b07", "and kept")], "foot": "Kodak 10-K for 2000, segment information (sales and earnings from operations by segment, 1998-2000)."}, 1999, []),
 "b08": ("kchart", {"to": 1997, "gat": 0.03, "gspan": 0.3, "mv": True, "peak": True, "peakAt": fr("b08", "At that price"), "hl": [1997]}, 1997, [[0.6, "hit"]]),
 "b09": ("proto", {"mode": "capture", "gridAt": fr("b09", "It caught"), "tapeAt": fr("b09", "and took 23")}, 1975, []),
 "b10": ("proto", {"mode": "playback", "tvAt": 0.02, "patAt": fr("b10", "Kodak filed")}, 1978, []),
 "b11": ("quote", {"head": "Steven Sasson, recalling 1975", "quote": {"lines": ["But it was filmless photography,", "so management's reaction was,", "'that's cute — but don't", "tell anyone about it.'"],
            "who": "Steven J. Sasson, Kodak engineer", "where": "interview, The New York Times (Claudia H. Deutsch), May 2008", "px": 46, "hot": [2]},
            "foot": ["his recollection, not a company record"], "footAt": fr("b11", "That is his memory")}, 1975, []),
 "b12": ("timeline", {"events": [{"d": "DECEMBER 1975", "t": "Digital prototype", "s": "built in a Kodak lab"},
                                  {"d": "DECEMBER 1978", "t": "Patent granted", "s": "electronic still camera, US 4,131,919"},
                                  {"d": "1996", "t": "Advanced Photo System", "s": "a new film format: cameras, film, processing"}], "hl": [2],
            "ats": [0.02, 0.2, fr("b12", "In 1996")], "src": "IEEE Spectrum (2022); US patent 4,131,919; Kodak 10-K for 1996 (Advanced Photo System)"}, 1996, []),
 "b13": ("quote", {"head": "Kodak's annual report for 2003 · why photography profits fell", "quote": {"lines": ["…the impact of digital substitution,", "resulting in a decrease in sales of", "higher margin traditional products,", "the impact of which was only partially", "offset by increased sales of lower", "margin digital products."],
            "who": "Eastman Kodak Company", "where": "Form 10-K for 2003, Photography segment (filed March 2004)", "px": 38, "hot": [2, 4]}}, 2003, []),
 "b14": ("quote", {"head": "2003 · Kodak's new strategy, point one", "quote": {"lines": ["Disciplined management of", "traditional imaging businesses", "to maximize cash generation over", "an extended period of time"],
            "who": "Eastman Kodak Company", "where": "Form 10-K for 2003, Item 1 (business strategy)", "px": 46, "hot": [2]},
            "foot": [f"annual dividend: ${F['dividend_2002']:.2f} a share (2002) → ${F['dividend_cut_2003']:.2f} (24 Sep 2003)", "Kodak 10-K for 2003"], "footAt": fr("b14", "The annual dividend")}, 2003, [[0.85, "hit"]]),
 "b15": ("camera", {"camAt": 0.02, "cardAt": fr("b15", "By 2004"), "pct": F["idc_us_share_2004"]}, 2004, []),
 "b16": ("digshare", {"ats": [fr("b16", "under a quarter"), fr("b16", "In 2005")], "quoteAt": fr("b16", "Its annual report")}, 2005, []),
 "b17": ("gmline", {"at": 0.02, "labs": [[1996, fr("b17", "In 1996")], [2005, fr("b17", "In 2005")], [2011, fr("b17", "By 2011")]], "noteAt": fr("b17", "Digital cameras were")}, 2011, []),
 "b18": ("seg", {"at1": fr("b18", "its film products"), "at2": fr("b18", "Its consumer digital"), "stampAt": fr("b18", "Film was paying")}, 2007, [[0.85, "hit"]]),
 "b19": ("timeline", {"events": [{"d": "APRIL 2003", "t": "Antonio Perez joins", "s": "25 years at HP; ran its inkjet business"},
                                  {"d": "JUNE 2005", "t": "Chief executive", "s": "then chairman, December 2005"},
                                  {"d": "2007", "t": "Home inkjet printers", "s": "Kodak's own: earn on the ink"}], "hl": [2],
            "ats": [0.02, fr("b19", "He had spent"), fr("b19", "In 2007")], "src": "Kodak 10-K for 2005 (executive officers) and 10-K for 2007 (consumer inkjet launch)"}, 2007, []),
 "b20": ("kchart", {"to": 2012, "from": 2004, "gat": 0.03, "gspan": 0.45, "mv": False, "fin": True, "labels": [[2007, "rev"], [2011, "rev"]], "hl": [2007],
            "note": [2007, "2007 profit (+$0.68bn): came with the sale of the Health Group"], "noteAt": fr("b20", "and the one profit")}, 2011, []),
 "b21": ("quote", {"head": "Fujifilm, on its own film business", "quote": {"lines": ["In the year 2000, photographic products", "made up sixty percent of Fujifilm's sales", "and two-thirds of its profit. … Within ten", "years, however, the booming market for", "digital photography destroyed that business."],
            "who": "FUJIFILM", "where": "press release, 18 June 2015 (for a book by its chairman, Shigetaka Komori)", "px": 38, "hot": [1, 4]}}, 2010, []),
 "b22": ("fuji", {"at": fr("b22", "Its results now"), "cmpAt": fr("b22", "In the three months"), "cardAt": fr("b22", "For that full year")}, 2026, []),
 "b23": ("kchart", {"to": 2011, "from": 1997, "gat": 0.03, "gspan": 0.4, "mv": True, "labels": [[1997, "mvh"], [2008, "mvl"], [2011, "mvl"]], "hl": [2008, 2011]}, 2011, []),
 "b24": ("figures", {"head": "19 January 2012 · Chapter 11, Southern District of New York", "items": [
            {"big": f"${DV['liab_minus_assets_2011_bn']:.2f}bn", "small": "liabilities above assets, 31 Dec 2011", "hot": True},
            {"big": f"{F['plants_closed']:.0f} · {F['labs_closed']:.0f}", "small": "factories · processing labs closed since 2003"},
            {"big": f"{F['jobs_cut']:,.0f}", "small": "jobs cut since 2003"}],
            "ats": [fr("b24", "At the end of 2011"), fr("b24", "closed 13"), fr("b24", "130 processing")], "src": "Kodak 8-K, 19 Jan 2012 (petition; press release quoting Antonio Perez); Kodak 10-K for 2011 (balance sheet)."}, 2012, [[0.05, "hit"]]),
 "b25": ("timeline", {"events": [{"d": "19 JANUARY 2012", "t": "Chapter 11", "s": "U.S. companies only"},
                                  {"d": "9 FEBRUARY 2012", "t": "Leaving cameras", "s": "digital cameras, pocket video, picture frames"},
                                  {"d": "28 SEPTEMBER 2012", "t": "Ending home printers", "s": "inkjet printer sales wound down from 2013"}], "hl": [1, 2],
            "ats": [0.02, fr("b25", "In February"), fr("b25", "In September")], "src": "Kodak 8-Ks: 19 Jan, 13 Feb and 28 Sep 2012"}, 2012, []),
 "b26": ("bars", {"head": "What the stock market said Kodak was worth", "max": 33,
            "bars": [{"v": DV["peak_bn"], "txt": f"~{bn(DV['peak_bn'])}", "label": "Q1 1997, peak", "sub": "our estimate: high price x shares"},
                     {"v": DV["mv_jun2012_m"] / 1000, "txt": f"~${DV['mv_jun2012_m']:.0f}m", "label": "30 June 2012", "sub": "Kodak's 10-K: shares held by the public", "hot": True}],
            "ats": [0.05, fr("b26", "valued its")], "foot": "Kodak 10-K filings: 1997 Market Price Data x shares at 31 Dec 1996; cover page of the 10-K for 2012 (non-affiliate equity)."}, 2012, [[0.55, "hit"]]),
 "b27": ("patents", {"valAt": fr("b27", "A valuation"), "licAt": fr("b27", "Its chief executive"), "saleAt": fr("b27", "In December 2012"), "pctAt": fr("b27", "About a fifth")}, 2012, []),
 "b28": ("timeline", {"events": [{"d": "23 AUGUST 2013", "t": "Plan confirmed", "s": "including cancelling every old share"},
                                  {"d": "3 SEPTEMBER 2013", "t": "Out of bankruptcy", "s": "old shares cancelled; new stock issued"},
                                  {"d": "SEPTEMBER 2013", "t": f"${F['kpp_price']:.0f}m to UK pension plan", "s": "photo printing + document scanning: Kodak Alaris"}], "hl": [1],
            "ats": [0.02, 0.15, fr("b28", "Its consumer")], "src": "Kodak 8-Ks, 23 Aug and 3 Sep 2013; Kodak 10-K for 2013 (KPP settlement); 10-K for 2015 (Kodak Alaris)"}, 2013, []),
 "b29": ("today", {"at": fr("b29", "In 2025"), "printAt": fr("b29", "Two thirds"), "filmAt": 9, "mvAt": 9}, 2025, []),
 "b30": ("today", {"at": -1, "printAt": -1, "filmAt": 0.02, "mvAt": fr("b30", "In June 2025")}, 2025, []),
 "b31": ("kchart", {"to": 2012, "from": 1993, "gat": 0.02, "gspan": 0.35, "mv": True, "fin": True, "labels": [[1996, "rev"], [2012, "rev"], [1997, "mvh"], [2012, "mvl"]]}, 2012, []),
 "b32": ("bars", {"head": "Side by side, in US dollars", "max": 33,
            "bars": [{"v": DV["peak_bn"], "txt": f"~{bn(DV['peak_bn'])}", "label": "Peak market value", "sub": "Q1 1997, our estimate"},
                     {"v": DV["mv_jun2012_m"] / 1000, "txt": f"~${DV['mv_jun2012_m']:.0f}m", "label": "Publicly held shares", "sub": "30 June 2012, in bankruptcy", "hot": True},
                     {"v": F["patent_sale"] / 1000, "txt": f"~${F['patent_sale']:.0f}m", "label": "Digital imaging patents", "sub": "sold and licensed, Dec 2012"}],
            "ats": [fr("b32", "The peak"), fr("b32", "In bankruptcy"), fr("b32", "And the digital")], "x0": 300, "x1": 1620,
            "foot": "Kodak 10-K filings (prices, shares, cover page of the 10-K for 2012); Kodak 8-K, 19 Dec 2012 (patents)."}, 2012, []),
 "b33": ("bullets", {"head": "Limits", "px": 32, "items": ["Market values: our estimates, quarterly high/low price x shares at the start of the year",
            "Trading highs and lows, not closing prices", "The $60m is Kodak's own figure, for shares held by non-affiliates",
            f"Not inflation-adjusted: the 1997 peak ≈ ${DV['peak_2025usd_bn']:.0f}bn in 2025 dollars (BLS CPI-U)", "Restated accounts: each figure as that year's filing reported it",
            "Sasson's account is his memory · Fujifilm's yen are not converted"]}, 2026, []),
 "b34": ("bullets", {"head": "Three things", "px": 40, "items": ["Kodak invented the digital camera, and built a big digital business",
            f"Digital never earned what film had: gross margin {DV['gm_1996']:.0f}% → {DV['gm_2011']:.0f}%", "Fujifilm survived the same shock far from photography"]}, 2026, []),
 "b35": ("endcard", {}, 2026, []),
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
sb = {"episode": "wf04", "title": "Kodak: How the Inventor of the Digital Camera Fell from $31 Billion to $60 Million", "case": "CASE 04 · KODAK",
      "voice": "am_puck", "lang": "en-us", "speed": 1.1, "gap": 0.5, "tail": 11, "beats": OUT}
(H / "storyboard.json").write_text(json.dumps(sb, indent=1, ensure_ascii=False))
print(len(OUT), "beats", sum(len(b["text"].split()) for b in OUT), "words")
for b in OUT:
    if "say" in b and any(ch.isdigit() for ch in re.sub(r"\b(19|20)\d\d\b|\b\d+(st|th|nd|rd)\b", "", b["say"])): print("digits left:", b["id"], re.findall(r"\S*\d\S*", b["say"]))
