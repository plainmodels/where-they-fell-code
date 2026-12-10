"""Write wf03/data.json from data.csv (the single data source).

    python3 build_data.py

data.csv has one sourced row per number. Market values are computed here, never typed: for each year, the highest
(lowest) quoted share price in that year's 20-F Item 9 x shares outstanding at the start of the year (the previous
31 December, from the 20-F equity statement; same split basis). This is the wf02 method; Nokia's 20-F gives quoted
(intraday) highs and lows, not closing prices.
"""
import csv, json, pathlib
H = pathlib.Path(__file__).resolve().parent
rows = list(csv.DictReader(open(H / "data.csv")))
ser = lambda s: {int(r["period"]): float(r["value"]) for r in rows if r["series"] == s}
one = lambda s, p: next(float(r["value"]) for r in rows if r["series"] == s and r["period"] == p)
ph, pl, sh, un, se, ns, op = (ser(s) for s in ("price_high", "price_low", "shares_end", "units", "share_est", "net_sales", "op_profit"))
mk = ser("market_units"); sm = ser("smart_units"); ss = ser("smart_share_est")
for y, v in mk.items(): se.setdefault(y, round(un[y] / v * 100, 1))      # 1998-1999: our arithmetic from Nokia's own volume and market estimates

years = []
for y in range(1998, 2014):
    d = {"y": y, "mvh": round(ph[y] * sh[y - 1] / 1000, 2), "mvl": round(pl[y] * sh[y - 1] / 1000, 2)}       # EUR billion
    if y in un: d["units"] = un[y]
    if y in se: d["share"] = se[y]
    if y in sm: d["smart"] = sm[y]
    if y in ns: d["sales"], d["op"] = round(ns[y] / 1000, 3), round(op[y] / 1000, 3)
    years.append(d)
Y = {d["y"]: d for d in years}
deal = {r["period"]: float(r["value"]) for r in rows if r["series"] == "deal"}
today = {r["period"]: float(r["value"]) for r in rows if r["series"] == "today"}
peak = Y[2000]["mvh"]
derived = {"peak_bn": peak, "peak_end2000_shares_bn": round(ph[2000] * sh[2000] / 1000, 2),
           "low2001_bn": Y[2001]["mvl"], "high2007_bn": Y[2007]["mvh"], "low2008_bn": Y[2008]["mvl"], "low2012_bn": Y[2012]["mvl"],
           "peak_to_sales_2000": round(peak / Y[2000]["sales"], 1), "share1998": se[1998], "share_peak": max(se.values()),
           "share_peak_year": max(se, key=se.get), "units_peak": max(un.values()), "units_peak_year": max(un, key=un.get)}
data = {"years": years, "deal": deal, "today": today, "smart_share": {str(k): v for k, v in ss.items()}, "lumia_2012": one("lumia_units", "2012"),
        "net_profit_2012_bn": one("net_profit", "2012") / 1000, "derived": derived}
# the narration depends on these; fail loudly if data.csv changes under it
assert 295 <= peak <= 305, "b01/b02/title say 'about 300 billion euros'"
assert derived["low2012_bn"] < deal["total"], "b24/b36: the 2012 low was below the 5.44bn Microsoft agreed to pay"
assert derived["share_peak"] == 39 and derived["share_peak_year"] == 2008, "b10: peak share 39% in 2008 (Nokia's estimate)"
assert derived["units_peak"] == 468 and derived["units_peak_year"] == 2008, "b10: 468 million phones in 2008"
assert abs(deal["D&S business"] + deal["patent licence"] - deal["total"]) < 0.005
assert Y[2007]["mvh"] > max(Y[y]["mvh"] for y in range(2003, 2007)), "b14: 2007 high was the highest since 2002"
assert Y[2002]["mvh"] > Y[2007]["mvh"]
assert 9.5 <= derived["peak_to_sales_2000"] <= 10.5, "b08: about ten times its sales"
assert round(se[1998]) == 25, "b06: about a quarter"
(H / "data.json").write_text(json.dumps(data, indent=1))
print("data.json:", len(years), "years; derived", derived)
for d in years: print(d)
