"""Write wf04/data.json from data.csv (the single data source).

    python3 build_data.py

data.csv has one sourced row per number. Market values are computed here, never typed (the wf02/wf03 method): for each
year, the highest (lowest) quarterly price in that year's 10-K Market Price Data table x common shares outstanding at the
start of the year (the previous 31 December, five-year Summary of Operating Data). Kodak's 10-K prices are the quarter's
high and low sale prices (intraday), not closes. Revenue and net income come from the five-year summaries (each block
from one filing, so restatements inside a block are consistent); gross margin from each year's own income statement,
as first reported. Nothing is inflation-adjusted except the one CPI line said as such in the Limits.
"""
import csv, json, pathlib
H = pathlib.Path(__file__).resolve().parent
rows = list(csv.DictReader(open(H / "data.csv")))
ser = lambda s: {int(r["period"]): float(r["value"]) for r in rows if r["series"] == s}
fact = {r["period"]: float(r["value"]) for r in rows if r["series"] == "fact"}
ph, pl, sh, rev, ni, gs, gc, dg = (ser(s) for s in ("price_high", "price_low", "shares_end", "revenue", "net_income", "gp_sales", "gp_cogs", "digital_sales"))
cdg, film = ser("seg_cdg"), ser("seg_film")

years = []
for y in range(1994, 2013):
    d = {"y": y, "rev": round(rev[y] / 1000, 3), "ni": round(ni[y] / 1000, 3), "gm": round((gs[y] - gc[y]) / gs[y] * 100, 1),
         "mvh": round(ph[y] * sh[y - 1] / 1000, 3), "mvl": round(pl[y] * sh[y - 1] / 1000, 4)}           # USD billion
    if y in dg: d["dig"] = round(dg[y] / 1000, 3); d["dig_pct"] = round(dg[y] / rev[y] * 100, 1)
    years.append(d)
Y = {d["y"]: d for d in years}
peak = Y[1997]["mvh"]
cpi = fact["cpi_2025"] / fact["cpi_feb1997"]
q1_low_m = round(fact["q1_2012_low"] * sh[2011], 1); q1_high_m = round(fact["q1_2012_high"] * sh[2011], 1)
derived = {
    "peak_bn": peak, "peak_2025usd_bn": round(peak * cpi, 1), "cpi_factor": round(cpi, 3),
    "best_after_1999_bn": max(Y[y]["mvh"] for y in range(2000, 2013)),
    "low2008_bn": Y[2008]["mvl"], "low2011_m": round(Y[2011]["mvl"] * 1000, 1), "low2012_m": round(Y[2012]["mvl"] * 1000, 1),
    "q1_2012_low_m": q1_low_m, "q1_2012_high_m": q1_high_m, "mv_jun2012_m": fact["cover_mv_jun2012"], "mv_jun2013_m": fact["cover_mv_jun2013"],
    "fall_pct": round((1 - fact["cover_mv_jun2012"] / 1000 / peak) * 100, 2),
    "rev_peak_year": max(rev, key=rev.get), "rev_peak_bn": round(max(rev.values()) / 1000, 2),
    "gm_1996": Y[1996]["gm"], "gm_2005": Y[2005]["gm"], "gm_2011": Y[2011]["gm"], "gm_2012": Y[2012]["gm"],
    "dig_pct_2002": Y[2002]["dig_pct"], "dig_pct_2005": Y[2005]["dig_pct"],
    "film_2005_07_m": sum(film.values()), "cdg_2005_07_m": sum(cdg.values()),
    "patent_pct_of_valuation": [round(fact["patent_sale"] / (fact["patent_valuation_high"] * 1000) * 100), round(fact["patent_sale"] / (fact["patent_valuation_low"] * 1000) * 100)],
    "ni_1995_2000_bn": round(sum(ni[y] for y in range(1995, 2001)) / 1000, 2), "ni_2005_2012_bn": round(sum(ni[y] for y in range(2005, 2013)) / 1000, 2),
    "loss_years_2005_2012": sum(1 for y in range(2005, 2013) if ni[y] < 0),
    "liab_minus_assets_2011_bn": round((fact["liabilities_2011"] - fact["assets_2011"]) / 1000, 2),
}
ci = {int(r["period"]): float(r["value"]) for r in rows if r["series"] == "ci_sales"}; ce = {int(r["period"]): float(r["value"]) for r in rows if r["series"] == "ci_earn"}
derived["ci_margin_1999"] = round(ce[1999] / ci[1999] * 100, 1)
data = {"years": years, "fact": fact, "seg": {"film": {str(k): v for k, v in film.items()}, "cdg": {str(k): v for k, v in cdg.items()}},
        "ci1999": {"sales": ci[1999], "earn": ce[1999]}, "derived": derived}

# the narration depends on these; fail loudly if data.csv changes under it
assert 31.0 <= peak <= 31.5, "title/b01/b02: '31 billion dollars' (computed 31.4)"
assert all(Y[y]["mvh"] < peak for y in Y if y != 1997), "b08: Q1 1997 was the highest market value in 1994-2012"
assert 55 <= fact["cover_mv_jun2012"] <= 65 and 55 <= q1_low_m <= 65, "title/b02/b26: 'about 60 million'"
assert derived["fall_pct"] > 99.7, "b02: 'lost almost all of it' (99.8%)"
assert derived["rev_peak_year"] == 1996 and 15.9 <= derived["rev_peak_bn"] <= 16.0, "b06: peak revenue about 16 billion in 1996"
assert round(Y[1996]["gm"]) == 48 and round(Y[2005]["gm"]) == 26 and round(Y[2011]["gm"]) == 15, "b17: gross margin 48 -> 26 -> 15"
assert 17 <= derived["ci_margin_1999"] <= 18, "b07: Consumer Imaging kept about 17 or 18 cents of every dollar as operating earnings"
assert derived["dig_pct_2002"] < 25 and derived["dig_pct_2005"] > 50, "b16: under a quarter (2002) to over half (2005)"
assert derived["film_2005_07_m"] == 1310 and derived["cdg_2005_07_m"] == -706, "b18: film +1.31bn, consumer digital -706m"
assert derived["patent_pct_of_valuation"] == [20, 24], "b27: about a fifth"
assert derived["loss_years_2005_2012"] == 7, "b20: lost money in seven of the eight years 2005-2012"
assert derived["best_after_1999_bn"] < peak * 0.75
assert derived["low2012_m"] < 50, "b31: at its 2012 low under 50 million"
assert fact["patent_sale"] / fact["cover_mv_jun2012"] > 8, "b32: more than eight times"
assert round(rev[2007] / 1000, 1) == 10.3 and round(rev[2011] / 1000) == 6, "b20: 10.3bn (2007) to 6bn (2011)"
assert round(Y[2008]["mvl"], 1) == 1.7 and 140 <= derived["low2011_m"] <= 150, "b23: 1.7bn (2008 low), ~145m (2011 low)"
assert round(Y[1996]["rev"], 1) == 16.0 and round(Y[1996]["ni"], 1) == 1.3, "b06"
assert round(Y[2012]["rev"], 1) == 4.1, "b31"
assert 60 <= derived["peak_2025usd_bn"] <= 66, "b32 Limits: about 63 billion in 2025 dollars"
(H / "data.json").write_text(json.dumps(data, indent=1))
print("data.json:", len(years), "years"); print(json.dumps(derived, indent=1))
for d in years: print(d)
