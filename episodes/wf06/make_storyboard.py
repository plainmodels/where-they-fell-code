"""Write wf06/storyboard.json.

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
SAY = {"WeWork's": "We Work's", "WeWork": "We Work", "SoftBank's": "Soft Bank's", "SoftBank": "Soft Bank", "S-1": "S one", "SEC's": "S E C's",
       "SPAC": "spack", "BowX": "Bo X", "Neumann's": "Noyman's", "Neumann": "Noyman", "Rebekah": "Rebecca", "Yardi": "Yardee",
       "Chapter 11": "Chapter eleven", "one-for-forty": "one for forty", "co-founder": "co founder", "co-chief": "co chief",
       "non-executive": "non executive", "property-software": "property software", "blank-check": "blank check"}

# Kokoro reads "47.2" as "forty-seven. two" and "4,800" as "four, eight hundred" (checked for wf01), so every decimal
# and every comma-grouped number is written out in words for the voice.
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
    return s

L = D["ladder"]
M45 = f"~${int(F['mv_nov3_2023_m'] + 0.5)}m"   # round half up (Python's :.0f prints 44 for 44.5)
V = {   # beat id: (scene, params, story year, sfx)
 "b01": ("coldopen", {"hi": f"${F['val_jan2019_bn']:.0f}bn", "lo": M45}, 2019, [[0.05, "hit"]]),
 "b02": ("teaser", {"rentAt": fr("b02", "In 2019"), "backAt": fr("b02", "against 4 billion"), "barsAt": fr("b02", "Our numbers")}, 2023, []),
 "b03": ("title", {"kicker": "CASE 06", "title": ["WeWork: how a", "$47 billion startup", "fell to $45 million"], "sub": "and was it ever the tech company it said it was?"}, 2023, []),
 "b04": ("bullets", {"head": "A chain of decisions", "px": 42, "items": ["The pitch", "SoftBank's money", "The filing", "The offering that never happened",
                     "The second try", "The bankruptcy", "What WeWork is today"]}, 2026, []),
 "b05": ("model", {"ats": [fr("b05", "Rent a floor"), fr("b05", "Fit it out"), fr("b05", "Then rent it back")]}, 2010, []),
 "b06": ("quote", {"head": "The We Company · Form S-1 · August 2019", "quote": {"lines": ["Our mission is to elevate", "the world's consciousness."],
            "who": "The We Company (WeWork)", "where": "Form S-1, prospectus summary, second line (filed 14 Aug 2019), as quoted by Fortune and CNBC", "px": 54, "hot": [1]},
            "foot": ["its product, in the same filing: “space-as-a-service”", "S-1, as quoted by VentureBeat and CNBC"], "footAt": 0.05}, 2019, []),
 "b07": ("wchart", {"to": 2018, "gat": 0.05, "gspan": 0.35, "labels": [[2016, "rev"], [2017, "rev"], [2018, "rev"]],
            "card": [f"{F['locations_jun2019']:.0f} locations", f"in {F['cities_jun2019']:.0f} cities, {F['countries_jun2019']:.0f} countries", f"{F['members_jun2019']:,.0f} memberships"],
            "cardLabel": "30 june 2019 · s-1", "cardAt": fr("b07", "By June 2019"), "src": "Revenue: The We Company S-1 (Aug 2019), via Crunchbase News. Locations and memberships: S-1, via Axios and CNBC."}, 2018, []),
 "b08": ("ladder", {"n": 1, "ats": [fr("b08", "at a valuation")], "pre": [{"at": 0.03, "out": round(fr("b08", "In August 2017") - 0.02, 3), "big": "SoftBank", "small": "From 2017, the biggest checks came from one investor"}, {"at": fr("b08", "In August 2017"), "out": round(fr("b08", "at a valuation") - 0.03, 3), "big": f"${F['softbank_2017_bn']}bn", "small": "SoftBank and its Vision Fund · confirmed, Aug 2017 (Forbes)"}], "note": f"SoftBank and its Vision Fund: ${F['softbank_2017_bn']}bn confirmed, Aug 2017 (Forbes)", "noteAt": fr("b08", "In August 2017")}, 2017, []),
 "b09": ("ladder", {"n": 2, "from": 1, "ats": [fr("b09", "in a deal that valued")], "note": f"${F['softbank_jan2019_bn']:.0f}bn more in Jan 2019 · a ${F['softbank_floated_bn']:.0f}bn plan was discussed in late 2018 (Bloomberg)",
            "noteAt": fr("b09", "And it was far smaller")}, 2019, [[0.3, "hit"]]),
 "b10": ("doc", {"items": ["revenue and losses", "leases", "the founder's dealings", "control"], "itemsAt": fr("b10", "the document")}, 2019, []),
 "b11": ("wchart", {"to": 2018, "from": 2018, "loss": True, "lossAts": [fr("b11", "In 2016"), fr("b11", "In 2017"), fr("b11", "In 2018")],
            "labels": [[2016, "rev"], [2017, "rev"], [2018, "rev"], [2016, "nl", fr("b11", "In 2016", 0.05)], [2017, "nl", fr("b11", "In 2017", 0.03)], [2018, "nl", fr("b11", "In 2018", 0.03)]],
            "card": [f"−${-D['h1_2019']['nl'] * 1000:.0f}m", "net loss, six months", "to 30 June 2019"], "cardLabel": "first half 2019 · s-1", "cardAt": fr("b11", "And in the first half"),
            "src": "Net loss (consolidated) and revenue: The We Company S-1 (Aug 2019), via Crunchbase News; first half 2019 via Axios."}, 2019, []),
 "b12": ("burn", {"dayAt": fr("b12", "in 2018"), "memAt": fr("b12", "That is about")}, 2018, []),
 "b13": ("leases", {"rentAt": fr("b13", "The filing listed"), "termAt": fr("b13", "Its leases in America"), "backAt": fr("b13", "Against that"),
            "ratioAt": fr("b13", "11.8 dollars"), "yearsAt": fr("b13", "Or about 26")}, 2019, [[0.72, "hit"]]),
 "b14": ("bars", {"head": "Two numbers from 2019", "max": 52, "bars": [
            {"v": F["lease_obligations_bn"], "txt": f"${F['lease_obligations_bn']}bn", "label": "future rent", "sub": "S-1, as of 30 June 2019"},
            {"v": F["val_jan2019_bn"], "txt": f"${F['val_jan2019_bn']:.0f}bn", "label": "the whole company", "sub": "Jan 2019 deal valuation, as reported", "hot": True}],
            "ats": [0.05, fr("b14", "what the January")], "foot": "S-1 via CNBC (rent, undiscounted); Reuters, 7 Jan 2019 (valuation). Two different kinds of number."}, 2019, []),
 "b15": ("figures", {"head": "According to the S-1 · the founder's dealings", "items": [
            {"big": f"{F['neumann_props']:.0f} buildings", "small": "leased to WeWork, in which Neumann had ownership stakes"},
            {"big": f"${F['neumann_rent_m']}m", "small": "paid to those landlords, 2016 to June 2019"},
            {"big": f"${F['trademark_m']}m", "small": "in stock, for the trademark “We”, to We Holdings", "hot": True}],
            "ats": [fr("b15", "Adam Neumann had"), fr("b15", "whose landlords"), fr("b15", "And WeWork had paid")],
            "src": "S-1 (14 Aug 2019), as reported by CNBC (17 Aug 2019). We Holdings: the two co-founders' investment vehicle."}, 2019, []),
 "b16": ("figures", {"head": "According to the S-1 · control", "items": [
            {"big": f"{F['votes_high']:.0f} votes", "small": "for each of Neumann's high-vote shares"},
            {"big": "majority", "small": "of the voting power, held by Neumann"},
            {"big": "successor", "small": "his wife, Rebekah, given a role in choosing the next CEO", "hot": True}],
            "ats": [fr("b16", "Neumann's shares"), fr("b16", "giving him"), fr("b16", "And if he died")],
            "src": "The We Company S-1 (14 Aug 2019), as quoted by VentureBeat and CNBC."}, 2019, []),
 "b17": ("timeline", {"events": [{"d": "4 SEPTEMBER 2019", "t": "Trademark deal unwound", "s": "amended S-1: 'at Adam's direction'"},
                                  {"d": "13 SEPTEMBER 2019", "t": "20 votes → 10", "s": "the board picks any successor"},
                                  {"d": "16 SEPTEMBER 2019", "t": "Offering postponed", "s": "as reported by CNBC"}], "hl": [2],
            "ats": [fr("b17", "On the 4th"), fr("b17", "On the 13th"), fr("b17", "Days later")], "src": "Amended S-1s of 4 and 13 Sep 2019, as reported by CNBC; CNBC, 16 Sep 2019."}, 2019, []),
 "b18": ("timeline", {"events": [{"d": "24 SEPTEMBER 2019", "t": "Steps down as CEO", "s": "non-executive chairman"},
                                  {"d": "24 SEPTEMBER 2019", "t": "Gives up majority control", "s": "two co-chief executives take over"},
                                  {"d": "30 SEPTEMBER 2019", "t": "Filing withdrawn", "s": "no stock market listing"}], "hl": [2],
            "ats": [0.02, fr("b18", "He became"), fr("b18", "On the 30th")], "src": "CNBC and Reuters, 24 Sep 2019; Reuters and the Los Angeles Times, 30 Sep 2019."}, 2019, [[0.8, "hit"]]),
 "b19": ("figures", {"head": "23 October 2019 · SoftBank's rescue, in its own release", "lh": 160, "items": [
            {"big": f"${F['rescue_new_financing_bn']:.0f}bn", "small": "new financing"},
            {"big": f"up to ${F['rescue_tender_bn']:.0f}bn", "small": "offer for other shareholders' stock"},
            {"big": f"${F['rescue_accel_bn']}bn", "small": "already promised, paid early"},
            {"big": f"~{F['rescue_ownership_pct']:.0f}%", "small": "SoftBank's economic ownership afterwards", "hot": True}],
            "ats": [fr("b19", "5 billion"), fr("b19", "an offer of up to"), fr("b19", "and 1.5 billion"), fr("b19", "It would own")],
            "src": f"SoftBank Group press release, 23 Oct 2019. Valuation about ${F['val_oct2019_bn']:.0f}bn: The Wall Street Journal, 21 Oct 2019."}, 2019, []),
 "b20": ("ladder", {"n": 4, "from": 2, "ats": [0.05, fr("b20", "In May 2020")], "note": "“foolish”: Masayoshi Son, SoftBank results presentation, 18 May 2020 (CNBC)",
            "noteAt": fr("b20", "Presenting it")}, 2020, []),
 "b21": ("timeline", {"events": [{"d": "26 MARCH 2021", "t": "SPAC deal with BowX", "s": f"about ${F['val_spac_bn']:.0f}bn, including debt"},
                                  {"d": "20 OCTOBER 2021", "t": "Merger closes", "s": f"about ${F['spac_proceeds_bn']}bn of gross cash"},
                                  {"d": "21 OCTOBER 2021", "t": "Trading in New York", "s": "New York Stock Exchange"}], "hl": [2],
            "ats": [0.02, fr("b21", "It closed"), fr("b21", "and WeWork shares")], "src": "Bloomberg and Reuters, 26 Mar 2021; WeWork release, 20 Oct 2021."}, 2021, []),
 "b22": ("wchart", {"to": 2022, "from": 2018, "loss": True, "gat": 0.03, "gspan": 0.3, "hl": [2021],
            "labels": [[2020, "rev", fr("b22", "Revenue fell")], [2021, "rev", fr("b22", "to 2.57")], [2021, "nl", fr("b22", "and the net loss")]],
            "mirror": fr("b22", "In five of")}, 2021, []),
 "b23": ("bars", {"head": "2016 to 2022, added up", "kicker": "our sum of each year's figures", "max": 24, "bars": [
            {"v": DV["sum_rev_bn"], "txt": f"${DV['sum_rev_bn']:.1f}bn", "label": "revenue"},
            {"v": DV["sum_nl_bn"], "txt": f"${DV['sum_nl_bn']:.1f}bn", "label": "net losses", "hot": True}],
            "ats": [fr("b23", "15.8 billion"), fr("b23", "and 17.8")], "stamp": [f"${DV['lost_per_100']:.0f} LOST PER $100 IN", 960, 268, fr("b23", "For every")],
            "foot": "Our arithmetic from the yearly figures in the main chart (2019-2022 losses rounded as stated). Net loss, not cash."}, 2022, []),
 "b24": ("figures", {"head": "2022 · WeWork's annual report, as reported", "lh": 160, "items": [
            {"big": f"${Y[2022]['rev']:.2f}bn", "small": "revenue, up 26%"},
            {"big": f"{F['members_end2022']:,.0f}", "small": "memberships, a record"},
            {"big": f"−${-Y[2022]['nl']:.1f}bn", "small": "net loss, half of 2021's"},
            {"big": f"${F['cash_end2022_m']:.0f}m", "small": "cash at the end of the year", "hot": True}],
            "ats": [fr("b24", "Revenue rose"), fr("b24", "memberships reached"), fr("b24", "and the loss"), fr("b24", "But WeWork")],
            "src": "WeWork 10-K for 2022 and shareholder letter, as reported by The Real Deal (29 Mar 2023)."}, 2022, []),
 "b25": ("quote", {"head": "WeWork · results for April to June 2023 · 8 August 2023", "quote": {"lines": ["…substantial doubt exists about", "the Company's ability to continue", "as a going concern."],
            "who": "WeWork Inc.", "where": "second-quarter 2023 results release (citing its 10-Q)", "px": 46, "hot": [0]},
            "foot": [f"cash: ${F['cash_jun2023_m']:.0f}m at 30 June 2023 · 18 Aug: a 1-for-40 reverse stock split", "WeWork release (8 Aug 2023); WeWork 8-K (18 Aug 2023)"], "footAt": fr("b25", "It had 205")}, 2023, []),
 "b26": ("bars", {"head": "The price put on WeWork", "max": 50, "bars": [
            {"v": F["val_jan2019_bn"], "txt": f"${F['val_jan2019_bn']:.0f}bn", "label": "January 2019", "sub": "SoftBank deal, as reported"},
            {"v": F["mv_nov3_2023_m"] / 1000, "txt": M45, "label": "3 November 2023", "sub": "stock market, last close", "hot": True}],
            "ats": [0.03, fr("b26", "Reports put")], "stamp": ["−99.9%", 1300, 420, fr("b26", "From 47 billion")],
            "foot": f"Close 84 cents (USA Today, Axios); ~$44.5m (Forbes). Our check: 84 cents x {DV['class_a_post_split_m']:.1f}m class A shares = ${DV['mv_check_m']:.1f}m."}, 2023, [[0.85, "hit"]]),
 "b27": ("figures", {"head": "6 November 2023 · Chapter 11, New Jersey", "items": [
            {"big": f"${F['ch11_assets_bn']:.1f}bn", "small": "assets, as of 30 June 2023"},
            {"big": f"${F['ch11_liabilities_bn']:.1f}bn", "small": "liabilities", "hot": True},
            {"big": f"{F['leases_rejected_day1']:.0f} leases", "small": f"to reject at once; talks with about {F['landlords_renegotiate']:.0f} landlords"}],
            "ats": [fr("b27", "It listed"), fr("b27", "and 18.7"), fr("b27", "It asked")], "src": "Reuters and CNBC, 7 Nov 2023, from the bankruptcy petition and first-day filings."}, 2023, [[0.05, "hit"]]),
 "b28": ("figures", {"head": "30 May 2024 · the bankruptcy plan, approved", "items": [
            {"big": f"−${F['plan_debt_cut_bn']:.0f}bn", "small": "of debt"},
            {"big": f"−${F['plan_rent_cut_bn']:.0f}bn", "small": "of future rent, more than half (WeWork's figures)", "hot": True},
            {"big": f"{F['plan_locations']:.0f}", "small": "locations to keep, about half of June 2023"}],
            "ats": [fr("b28", "removed about 4"), fr("b28", "12 billion"), fr("b28", "WeWork planned")], "src": "Reuters, 30 May 2024; BBC (company figures)."}, 2024, []),
 "b29": ("timeline", {"events": [{"d": "30 MAY 2024", "t": "Plan approved", "s": "debt and rent cut"},
                                  {"d": "11 JUNE 2024", "t": "Out of bankruptcy", "s": "old shares cancelled"},
                                  {"d": "JUNE 2024", "t": "New owner, new CEO", "s": f"Yardi: ${F['exit_yardi_m']:.0f}m of ${F['exit_new_money_m']:.0f}m · John Santora"}], "hl": [1],
            "ats": [0.02, 0.12, fr("b29", "Its new majority")], "src": "WeWork release, 11 Jun 2024; Reuters, 30 May 2024; Bisnow (Yardi's share)."}, 2024, []),
 "b30": ("figures", {"head": "WeWork in 2025 · the company's own figures", "items": [
            {"big": f"{F['locations_2025']:.0f}", "small": f"locations in {F['countries_2025']:.0f} countries"},
            {"big": f"{F['members_2025']:,.0f}", "small": "members"},
            {"big": f"{F['companies_2025']:,.0f}", "small": "companies"}],
            "ats": [fr("b30", "about 550,000"), fr("b30", "about 550,000", 0.05), fr("b30", "from 60,000")],
            "src": "WeWork release, 15 Dec 2025. EBITDA positive from late 2024: WeWork's own statements (Investopedia; Bisnow). Not audited figures."}, 2025, []),
 "b31": ("wchart", {"to": 2022, "from": 2022, "loss": True, "labels": [[2016, "rev"], [2019, "rev"], [2021, "nl"]],
            "card": ["$47bn → ~$45m", "Jan 2019 deal → Nov 2023 market"], "cardLabel": "the price", "cardAt": fr("b31", "And the price"), "cardBox": [380, 250, 360]}, 2023, []),
 "b32": ("statement", {"lines": ["$47.2bn of rent, on ~15-year leases", "against $4.0bn of committed revenue", "the fix in bankruptcy: −$12bn of rent", "a landlord, priced like a tech company"],
            "accent": [3], "px": 64, "sub": "WeWork's S-1 (2019) and its bankruptcy plan (2024), as reported"}, 2026, []),
 "b33": ("bullets", {"head": "Limits", "px": 32, "items": ["$47bn: a private deal price, as reported; WeWork did not publish it",
            "~$45m: a stock market value; a different kind of number", "Net loss is not the same as cash spent", "2019-2022 losses are rounded, as reported",
            "Filings read through copies and quotes, named in the description", "Nothing is adjusted for inflation"]}, 2026, []),
 "b34": ("bullets", {"head": "Three things", "px": 40, "items": ["Growth was real: revenue roughly doubled year after year",
            "So were the losses: bigger than revenue in 5 of 7 years", f"The risk was in its filing: ${F['lease_obligations_bn']}bn of rent vs ${F['backlog_bn']:.0f}bn committed"]}, 2026, []),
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
sb = {"episode": "wf06", "title": "WeWork: How a $47 Billion Startup Fell to $45 Million", "case": "CASE 06 · WEWORK",
      "voice": "am_puck", "lang": "en-us", "speed": 1.1, "gap": 0.5, "tail": 11, "beats": OUT}
(H / "storyboard.json").write_text(json.dumps(sb, indent=1, ensure_ascii=False))
print(len(OUT), "beats", sum(len(b["text"].split()) for b in OUT), "words")
for b in OUT:
    if "say" in b and re.search(r"\d[.,]\d", b["say"]): print("decimals left:", b["id"], re.findall(r"\S*\d[.,]\d\S*", b["say"]))
