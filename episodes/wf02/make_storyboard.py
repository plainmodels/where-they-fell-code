"""Write wf02/storyboard.json.

Narration comes from beats.py (the script's source of truth, which also writes script-table.md through build.py);
this file only adds, per beat id, the scene, its parameters, the story year for the ruler, and pronunciation respellings.
Numbers on screen come from data.json (built from data.csv) or from factcheck.csv rows copied into data.json's FACTS.

    python3 make_storyboard.py
"""
import importlib.util, json, pathlib, re
H = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("beats", H / "beats.py"); bm = importlib.util.module_from_spec(spec); spec.loader.exec_module(bm)
D = json.loads((H / "data.json").read_text()); F = D["facts"]; DV = D["derived"]; DL = D["deal"]; ST = D["stakes2015"]; AL = D["altaba"]
Y = {d["y"]: d for d in D["years"]}
TX = {b[0]: b[1] for b in bm.BEATS if not isinstance(b, str)}
def fr(bid, phrase, off=0.0):
    """Where a phrase starts in a beat's narration, as a fraction of its length: reveals land roughly when the words are said."""
    i = TX[bid].find(phrase); assert i >= 0, (bid, phrase); return round(max(0.0, i / len(TX[bid]) + off), 3)

# Kokoro (en-us) respellings: the subtitles keep the real spelling, the voice reads the respelling.
SAY = {"Filo": "Fy-lo", "Semel's": "Semmel's", "Semel": "Semmel", "Koogle": "Koo-gul", "Levinsohn": "Levin-son",
       "Mayer's": "Myer's", "Mayer": "Myer", "Tumblr": "Tumbler", "SEC": "S E C", "SoftBank": "Soft Bank",
       "Ballmer's": "Bawlmer's", "Ballmer": "Bawlmer", "Bartz": "Barts", "TechCrunch": "Tech Crunch", "AOL": "A O L", "dot-com": "dot com",
       "pay-for-performance": "pay for performance", "e-commerce": "e commerce", "Yahoo": "Yahhoo"}

# Kokoro's phonemiser reads "47.5" as "forty-seven. five" and "17,500" as "seventeen, five hundred" (checked for wf01 with
# tokenizer.phonemize), so every decimal and every comma-grouped number is written out in words for the voice.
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
    s = re.sub(r"\b19(\d\d)\b", lambda m: "nineteen " + (words(int(m.group(1))) if int(m.group(1)) >= 10 else "oh " + ONES[int(m.group(1))]), s)
    return s

bn = lambda v: f"${v:.1f}bn"
SRC10K = "Yahoo annual reports (10-K), SEC EDGAR"
V = {   # beat id: (scene, params, story year, sfx)
 "b01": ("coldopen", {"hi": f"${DV['peak_bn']:.0f}bn", "lo": f"${DL['Verizon at closing']:.1f}bn"}, 2000, [[0.05, "hit"]]),
 "b02": ("teaser", {"payAt": 0.0, "barsAt": fr("b02", "Our numbers")}, 2015, []),
 "b03": ("title", {"kicker": "CASE 02", "title": ["Yahoo: how a $127 billion", "company sold for $4.8 billion"], "sub": "and why its investments ended up worth more than it was"}, 2017, []),
 "b04": ("bullets", {"head": "A chain of decisions", "px": 42, "items": ["The directory, and search rented then rebuilt", "The media company", "The offers it turned down",
                     "The stakes that outgrew it", "The breaches and the sale", "What remains"]}, 2026, []),
 "b05": ("timeline", {"events": [{"d": "1994", "t": "A guide to the Web", "s": "David Filo and Jerry Yang, Stanford"},
                                  {"d": "MARCH 1995", "t": "Yahoo incorporated"},
                                  {"d": "APRIL 1996", "t": "Shares listed", "s": "initial public offering"}], "hl": [0],
                      "ats": [0.02, fr("b05", "It was incorporated"), fr("b05", "went public")], "src": "Yahoo annual report (10-K), 1996"}, 1994, []),
 "b06": ("directory", {"listAt": fr("b06", "By December 1996"), "n": F["listings_1996"], "cats": F["categories_1996"]}, 1996, []),
 "b07": ("adflow", {"pvAt": fr("b07", "In December 1996"), "pv2At": fr("b07", "In December 1999"), "pv": F["pageviews_m"]}, 1999, []),
 "b08": ("ychart", {"to": 2000, "gat": fr("b08", "Revenue:"), "gspan": 0.25, "mvAt": fr("b08", "And here is what"),
                    "labels": [[1996, "rev"], [2000, "rev"]], "peak": True, "peakAt": fr("b08", "At its highest")}, 2000, [[0.72, "hit"]]),
 "b09": ("ychart", {"to": 2001, "from": 2000, "gat": fr("b09", "Revenue fell"), "gspan": 0.1, "labels": [[2001, "rev"], [2001, "ni"], [2001, "mvl"]], "hl": [2001]}, 2001, []),
 "b10": ("search", {"mode": "rent", "boxAt": fr("b10", "So when"), "warAt": fr("b10", "Under a deal")}, 2000, []),
 "b11": ("quote", {"head": "17 April 2001 · Terry Semel to be chairman and chief executive", "quote": {"lines": ["The opportunities for combining", "traditional marketing and media with", "the interactivity of the Internet", "are extraordinary."],
                   "who": "Terry Semel", "where": "Yahoo press release, 17 April 2001 (8-K)", "px": 46},
                   "foot": ["a 24-year veteran of Warner Bros."], "footAt": 0.08}, 2001, []),
 "b12": ("search", {"mode": "build", "inkAt": fr("b12", "In March 2003"), "ovAt": fr("b12", "In October 2003"), "ownAt": fr("b12", "And in February 2004"),
                    "ink": F["inktomi_m"], "ov": F["overture_bn"]}, 2004, []),
 "b13": ("auction", {"bidAt": fr("b13", "advertisers bid"), "clickAt": fr("b13", "and pay when")}, 2003, []),
 "b14": ("ychart", {"to": 2006, "from": 2001, "gat": fr("b14", "Revenue went"), "gspan": 0.3, "labels": [[2002, "rev"], [2006, "rev"]],
                    "card": ["2009", f"{F['mkt_services_pct_2009']}% of revenue", "from 'marketing services' (10-K)"], "cardAt": fr("b14", "By 2009")}, 2006, []),
 "b15": ("statement", {"px": 64, "lines": ["2006: Yahoo offers about $1 billion", "for Facebook", "Facebook says no"], "accent": [2],
                       "sub": "reported by TechCrunch from Yahoo's internal documents (Dec 2006): a press report, not a filing",
                       "src": "TechCrunch, 12 December 2006"}, 2006, []),
 "b16": ("timeline", {"events": [{"d": "MAY 2001", "t": "Terry Semel chief executive", "s": "chairman too"},
                                  {"d": "18 JUNE 2007", "t": "Jerry Yang chief executive", "s": "Semel: non-executive chairman"}], "hl": [1], "ats": [0.02, 0.15],
                      "src": "Yahoo press releases (8-K), April 2001 and June 2007"}, 2007, []),
 "b17": ("offer", {"per": F["msft_per_share"], "prem": F["msft_premium_pct"], "tot": DL["Microsoft offer"], "totAt": fr("b17", "About 44.6"), "oneAt": fr("b17", "Its announcement")}, 2008, [[0.05, "hit"]]),
 "b18": ("quote", {"head": "11 February 2008 · Yahoo's board", "quote": {"lines": ["the Board believes that Microsoft's proposal", "substantially undervalues Yahoo! …", "as well as our substantial", "unconsolidated investments."],
                   "who": "Yahoo! Board of Directors", "where": "Yahoo press release, 11 February 2008 (8-K)", "px": 44, "hot": [3]},
                   "foot": ["unconsolidated investments: stakes in other companies, such as Yahoo Japan and Alibaba"], "footAt": 0.75}, 2008, []),
 "b19": ("quote", {"head": "3 May 2008 · Steve Ballmer to Jerry Yang", "quote": {"lines": ["I hereby formally withdraw", "Microsoft's proposal", "to acquire Yahoo!."],
                   "who": "Steve Ballmer, chief executive, Microsoft", "where": "letter of 3 May 2008, Microsoft News Center", "px": 52},
                   "foot": [f"Microsoft was willing to go to ${F['msft_raise']} a share; Yahoo wanted at least ${F['msft_gap']} more (Ballmer's account)"], "footAt": 0.05}, 2008, []),
 "b20": ("ychart", {"to": 2008, "from": 2006, "gat": 0.05, "gspan": 0.2, "labels": [[2008, "mvl"]], "hl": [2008], "line": {"v": DL["Microsoft offer"], "lab": "Microsoft's offer, Feb 2008: $44.6bn"}, "lineAt": 0.02}, 2008, []),
 "b21": ("search", {"mode": "handover", "bartzAt": 0.03, "bingAt": fr("b21", "In July"), "splitAt": fr("b21", "and Yahoo would keep"), "pct": F["bing_share_pct"],
                    "spentAt": fr("b21", "The search business"), "spent": F["search_spend_bn"]}, 2009, []),
 "b22": ("ychart", {"to": 2011, "from": 2008, "gat": 0.1, "gspan": 0.3, "labels": [[2010, "rev"], [2011, "rev"]], "bracket": [2010, 2011, "from 2010: only Yahoo's share of search revenue"], "bracketAt": 0.1}, 2011, []),
 "b23": ("timeline", {"events": [{"d": "1 APRIL 1996", "t": "Yahoo Japan joint venture", "s": f"with SoftBank · Yahoo owns about {F['yj_pct']}%"},
                                  {"d": "OCTOBER 2005", "t": "About 40% of Alibaba", "s": f"for ${F['alibaba_2005']['cash_bn']}bn cash + Yahoo's China business"}], "hl": [1],
                      "ats": [fr("b23", "Since 1996"), fr("b23", "And in 2005")], "src": "Yahoo annual reports (10-K), 1996, 2001 and 2005"}, 2005, []),
 "b24": ("figures", {"head": "Yahoo's Alibaba shares", "items": [{"big": f"${F['alibaba_2012']['bn']}bn", "small": f"2012: {F['alibaba_2012']['shares_m']} million shares sold back to Alibaba"},
                                                               {"big": f"${F['alibaba_2014']['bn']}bn", "small": f"Sep 2014: {F['alibaba_2014']['shares_m']} million sold at the stock market debut, ${F['alibaba_2014']['price']} each"},
                                                               {"big": f"{F['alibaba_kept_m']}m", "small": "shares still kept", "hot": True}],
                     "ats": [fr("b24", "In 2012"), fr("b24", "In September 2014"), fr("b24", "And it still")], "src": "Yahoo annual reports (10-K), 2012, 2014 and 2016"}, 2014, []),
 "b24b": ("equity", {"lineAt": fr("b24b", "It booked"), "v": 1.06}, 2014, []),
 "b25": ("stakes", {"mode": "parts", "ats": [fr("b25", "Yahoo's Alibaba"), fr("b25", "Its Yahoo Japan"), fr("b25", "Its cash"), fr("b25", "Together"), fr("b25", "But in the last")]}, 2015, []),
 "b26": ("stakes", {"mode": "tax", "taxAt": fr("b26", "It had already"), "alignAt": fr("b26", "Take that off"), "boxAt": fr("b26", "In other words")}, 2015, [[0.3, "tick"]]),
 "b27": ("quote", {"head": "9 December 2015 · the Alibaba spin-off is suspended", "quote": {"lines": ["Among other factors, we were", "concerned about the market's", "perception of tax risk"],
                   "who": "Maynard Webb, chairman, Yahoo", "where": "Yahoo press release, 9 December 2015 (8-K)", "px": 50},
                   "foot": ["next: the reverse plan, separating everything except the Alibaba stake"], "footAt": 0.75}, 2015, []),
 "b28": ("ceos", {"ats": [fr("b28", "Tim Koogle"), fr("b28", "Terry Semel"), fr("b28", "Jerry Yang"), fr("b28", "Carol Bartz"), fr("b28", "Tim Morse"),
                          fr("b28", "Scott Thompson"), fr("b28", "Ross Levinsohn"), fr("b28", "Marissa Mayer")], "countAt": fr("b28", "Counting")}, 2012, []),
 "b29": ("figures", {"head": "The Mayer years", "items": [{"big": f"${F['tumblr_bn']}bn", "small": "Tumblr, bought in 2013"},
                                                         {"big": f"${F['impair_2015_bn']}bn", "small": "2015 write-down of past acquisitions (goodwill), Tumblr included"},
                                                         {"big": f"−${-Y[2015]['ni']:.2f}bn", "small": "net loss, 2015", "hot": True}],
                     "ats": [0.02, fr("b29", "In 2015"), fr("b29", "and lost")], "src": "Yahoo press release, 20 May 2013; annual reports (10-K), 2015 and 2016"}, 2015, []),
 "b30": ("breach", {"step": 1, "ats": [0.05], "bracketAt": fr("b30", "had been stolen")}, 2016, [[0.12, "hit"]]),
 "b31": ("breach", {"step": 3, "ats": [fr("b31", "more than one billion"), fr("b31", "Yahoo said it now")]}, 2017, []),
 "b32": ("quote", {"head": "Yahoo annual report (10-K) for 2016 · Independent Committee", "quote": {"lines": ["the Company's information security", "team had contemporaneous knowledge", "of the 2014 compromise of user accounts"],
                   "who": "Independent Committee of Yahoo's board", "where": "Yahoo 10-K for 2016, filed 1 March 2017", "px": 46},
                   "foot": [f"24 April 2018: SEC penalty of ${F['sec_fine_m']} million", "for not disclosing the 2014 breach to investors for more than two years"], "footAt": fr("b32", "In 2018")}, 2017, []),
 "b33": ("split", {"mode": "split", "at": fr("b33", "Verizon would pay"), "outAt": fr("b33", "Not included"), "price": DL["Verizon announced"]}, 2016, []),
 "b33b": ("split", {"mode": "after", "at": 0.0, "outAt": 0.0, "price": DL["Verizon announced"]}, 2016, []),
 "b34": ("deal", {"ats": [0.02, fr("b34", "the price was cut"), fr("b34", "to 4.48"), fr("b34", "After the adjustments"), fr("b34", "Verizon recorded")]}, 2017, []),
 "b35": ("figures", {"head": "After the sale", "items": [{"big": "Altaba", "small": "16 June 2017: Yahoo! Inc. renamed, registered as an investment fund"},
                                                        {"big": "Oath", "small": "Verizon's unit combining AOL and Yahoo's business"},
                                                        {"big": f"~${F['oath_writedown_bn']}bn", "small": "Verizon's expected write-down of Oath, December 2018", "hot": True}],
                     "ats": [0.02, fr("b35", "The brand"), fr("b35", "In December 2018")], "src": "Altaba 8-K, 16 June 2017; Verizon 8-K, 11 December 2018"}, 2018, []),
 "b36": ("ychart", {"to": 2016, "from": 1995, "gat": 0.02, "gspan": 0.35, "labels": [[2008, "rev"], [2014, "ni"], [2000, "mvh"], [2006, "mvh"]], "full": True}, 2016, []),
 "b37": ("altaba", {"preAt": fr("b37", "It paid out"), "postAt": fr("b37", "and another"), "totAt": fr("b37", "About 74"), "leftAt": fr("b37", "At the end of 2025")}, 2025, []),
 "b38": ("timeline", {"events": [{"d": "13 JUNE 2017", "t": "Verizon owns Yahoo's business", "s": "combined with AOL as Oath"},
                                  {"d": "1 SEPTEMBER 2021", "t": "Sold to Apollo funds", "s": f"${F['apollo']['cash_bn']}bn cash + ${F['apollo']['pref_m']}m preferred · Verizon keeps {F['apollo']['kept_pct']}%"},
                                  {"d": "TODAY", "t": "Runs as Yahoo", "s": "privately owned"}], "hl": [1], "ats": [0.02, fr("b38", "In September 2021"), fr("b38", "The business now")],
                      "src": "Verizon 10-Q, quarter to 30 September 2021; press reports of the new name"}, 2021, []),
 "b39": ("valuebars", {"head": "Side by side", "max": 130, "bars": [{"v": DV["peak_bn"], "txt": f"${DV['peak_bn']:.0f}bn", "label": "Peak market value", "sub": "Jan 2000, our estimate"},
                                                                  {"v": DL["Verizon at closing"], "txt": f"${DL['Verizon at closing']:.1f}bn", "label": "The web business", "sub": "sold to Verizon, 2017", "hot": True},
                                                                  {"v": AL["total_bn"], "txt": f"~${AL['total_bn']:.0f}bn", "label": "Paid out by Altaba", "sub": "2019-2025, from the investments"}],
                       "ats": [fr("b39", "The stock market"), fr("b39", "The web business"), fr("b39", "And the investments")],
                       "foot": "Market value: our estimate (closing price x shares, 10-K). Sale: Verizon 10-Q. Payouts: Altaba N-CSR (per-share distributions x shares)."}, 2025, []),
 "b40": ("bullets", {"head": "Limits", "px": 36, "items": ["Market values: our estimates, price range x shares at the start of each year",
                     "Most years: trading highs and lows, not closing prices", "Revenue before 2002 restated for mergers; from 2010 search revenue counted net",
                     "Talks to buy Google (1998, 2002): accounts disagree, left out", "Facebook offer: press reports, not a filing", "Decisions and results, not motives"]}, 2026, []),
 "b41": ("bullets", {"head": "Three things", "px": 40, "items": ["The front door was built by hand; the search behind it was rented",
                     "Its best investments ended up worth more than Yahoo", "A breach known in 2014 cut the price by $350 million"]}, 2026, []),
 "b42": ("endcard", {}, 2026, []),
}

OUT, chapter = [], ""
for b in bm.BEATS:
    if isinstance(b, str): chapter = b[3:]; continue
    bid, text, visual = b
    scene, p, yr, sfx = V[bid]
    say = text
    for k, v in SAY.items(): say = re.sub(r"\b" + re.escape(k) + r"\b", v, say)
    say = spoken(say)
    beat = {"id": bid, "chapter": "" if bid in ("b01", "b02", "b03") else chapter, "scene": scene, "p": p, "yr": yr, "text": text, "visual": visual.split("`: ", 1)[-1]}
    if say != text: beat["say"] = say
    if sfx: beat["sfx"] = sfx
    if bid == "b03": beat["gap"] = 0.8
    OUT.append(beat)
missing = set(V) - {b["id"] for b in OUT}; assert not missing, missing
extra = {b["id"] for b in OUT} - set(V); assert not extra, extra
sb = {"episode": "wf02", "title": "Yahoo: How a $127 Billion Company Sold for $4.8 Billion", "case": "CASE 02 · YAHOO",
      "voice": "am_puck", "lang": "en-us", "speed": 1.1, "gap": 0.5, "tail": 11, "beats": OUT}
(H / "storyboard.json").write_text(json.dumps(sb, indent=1, ensure_ascii=False))
print(len(OUT), "beats", sum(len(b["text"].split()) for b in OUT), "words")
