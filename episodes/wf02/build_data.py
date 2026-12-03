"""Write wf02/data.json from data.csv (the single data source) plus the few factcheck.csv figures the scenes show.

    python3 build_data.py

data.csv has one sourced row per number. Market values are computed here, never typed: for each year,
high (low) share price from that year's 10-K Item 5 x shares outstanding at the start of the year from the same
filing's balance sheet (same stock-split basis). FACTS below are copied from named factcheck.csv rows.
"""
import csv, json, pathlib
H = pathlib.Path(__file__).resolve().parent
rows = list(csv.DictReader(open(H / "data.csv")))
ser = lambda s: {r["period"]: float(r["value"]) for r in rows if r["series"] == s}
one = lambda s, p: next(float(r["value"]) for r in rows if r["series"] == s and r["period"] == p)
rev, ni, ph, pl, sh = ser("revenue"), ser("net_income"), ser("price_high"), ser("price_low"), ser("shares_start")

years = []
for y in sorted(rev, key=int):
    d = {"y": int(y), "rev": round(rev[y] / 1000, 4), "ni": round(ni[y] / 1000, 4)}          # USD billion
    if y in ph: d["mvh"], d["mvl"] = round(ph[y] * sh[y] / 1000, 2), round(pl[y] * sh[y] / 1000, 2)
    years.append(d)
Y = {d["y"]: d for d in years}

sh15 = one("shares_end", "2015")
q4_15 = {"high": round(one("price_close_q", "Q4 2015") * sh15 / 1000, 2), "low": round(one("price_close_q", "Q4 2015 low") * sh15 / 1000, 2)}
stakes15 = {"alibaba": round(one("stake", "Alibaba, end 2015") / 1000, 2), "yahoo_japan": round(one("stake", "Yahoo Japan, end 2015") / 1000, 2),
            "cash": round(one("stake", "cash and marketable securities, end 2015") / 1000, 2), "tax": round(one("stake", "deferred tax on Alibaba, end 2015") / 1000, 2)}
deal = {k: one("deal", k) for k in ("Microsoft offer", "Verizon announced", "Verizon amended", "Verizon at closing", "Apollo cash")}
alt = {"pre": one("altaba", "pre-dissolution distribution"), "post": one("altaba", "post-dissolution distributions"),
       "shares_m": one("altaba", "shares"), "left_m": one("altaba", "net assets end 2025")}
alt["per_share"] = round(alt["pre"] + alt["post"], 2)
alt["total_bn"] = round(alt["per_share"] * alt["shares_m"] / 1000, 2)

FACTS = {   # factcheck.csv row in brackets
    "listings_1996": 500000, "categories_1996": 14,                         # [6]
    "pageviews_m": {"Dec 1996": 20, "Dec 1999": 465},                       # [7]
    "inktomi_m": 290, "overture_bn": 1.7,                                    # [14] [15]
    "mkt_services_pct_2009": 88,                                              # [18]
    "facebook_bn": 1,                                                         # [19]
    "msft_per_share": 31, "msft_premium_pct": 62, "msft_raise": 33, "msft_gap": 4,   # [21] [23]
    "bing_share_pct": 88, "search_spend_bn": 2,                               # [25] [26]
    "alibaba_2005": {"cash_bn": 1, "pct": 40}, "yj_pct": 34,                  # [28] [27]
    "alibaba_2012": {"shares_m": 523, "bn": 7.1}, "alibaba_2014": {"shares_m": 140, "bn": 9.4, "price": 68}, "alibaba_kept_m": 384,   # [29] [30] [31]
    "tumblr_bn": 1.1, "impair_2015_bn": 4.46,                                 # [37] [38]
    "breach": {"y2014_m": 500, "y2013_bn": 1, "all_bn": 3}, "sec_fine_m": 35, # [40] [41] [42] [44]
    "cut_m": 350, "oath_writedown_bn": 4.6,                                   # [47] [50]
    "apollo": {"cash_bn": 4.3, "pref_m": 750, "kept_pct": 10},              # [54]
    "altaba_nav": 1.61,                                                       # [53]
}
peak = Y[2000]["mvh"]
after = max(d["mvh"] for d in years if d["y"] > 2000)
data = {"years": years, "q4_2015": q4_15, "stakes2015": stakes15, "deal": deal, "altaba": alt, "facts": FACTS,
        "derived": {"peak_bn": peak, "low2001_bn": Y[2001]["mvl"], "low2008_bn": Y[2008]["mvl"], "best_after_bn": after,
                    "owned2015_bn": round(stakes15["alibaba"] + stakes15["yahoo_japan"] + stakes15["cash"], 2),
                    "owned2015_after_tax_bn": round(stakes15["alibaba"] + stakes15["yahoo_japan"] + stakes15["cash"] - stakes15["tax"], 2),
                    "stakes2015_bn": round(stakes15["alibaba"] + stakes15["yahoo_japan"], 2),
                    "msft_prev_close": round(FACTS["msft_per_share"] / 1.62, 2)}}
assert after < peak / 2, "narration b36 says the market value never got back to half the peak"
assert data["derived"]["stakes2015_bn"] > q4_15["high"], "narration b02 says the two stakes beat the market's price"
assert q4_15["low"] <= data["derived"]["owned2015_after_tax_bn"] <= q4_15["high"] + 0.5, "b26: after tax ~ market price"
(H / "data.json").write_text(json.dumps(data, indent=1))
print("data.json:", len(years), "years; derived", data["derived"], "q4 2015", q4_15, "altaba", alt)
