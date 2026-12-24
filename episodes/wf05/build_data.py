"""Write wf05/data.json from data.csv (the single data source).

    python3 build_data.py

data.csv has one sourced row per number. Rupee figures are Think & Learn's consolidated accounts as reported (crore = 10 million
rupees); dollar conversions here use the fiscal year's average INR/USD rate from FRED (EXINUS, Apr-Mar mean of monthly averages)
and are labelled "about". Valuations are funding-round prices or investors' marks as reported, never market prices.
"""
import csv, json, pathlib
H = pathlib.Path(__file__).resolve().parent
rows = list(csv.DictReader(open(H / "data.csv")))
def ser(s): return {r["period"]: float(r["value"]) for r in rows if r["series"] == s}
val, mark, inc, exp, loss, promo, fx, late, F = (ser(s) for s in ("valuation", "mark", "income", "expenses", "loss", "promotion", "fx", "late", "fact"))
fys = ["FY2020", "FY2021", "FY2022"]
fin = [{"fy": y, "inc": inc[y], "exp": exp[y], "loss": loss[y], "promo": promo[y], "fx": fx[y],
        "inc_usd_m": round(inc[y] * 10 / fx[y], 1), "exp_usd_m": round(exp[y] * 10 / fx[y], 1), "loss_usd_m": round(loss[y] * 10 / fx[y], 1),
        "spend_per_100": round(exp[y] / inc[y] * 100), "promo_pct": round(promo[y] / inc[y] * 100, 1)} for y in fys]
FI = {f["fy"]: f for f in fin}
path = [{"t": k, "v": v, "kind": "round"} for k, v in val.items()] + [{"t": k, "v": v, "kind": "mark"} for k, v in mark.items()]
path.sort(key=lambda p: (p["t"], p["kind"]))
D = {
    "peak_bn": max(val.values()),
    "mult_fy22": round(max(val.values()) * 1000 / FI["FY2022"]["inc_usd_m"], 1),
    "glas_bn_inr": round(F["glas_claim_cr"] / 100, 1), "bcci_bn_inr": round(F["bcci_claim_cr"] / 100, 2),
    "glas_over_bcci": round(F["glas_claim_cr"] / F["bcci_claim_cr"], 1),
    "glas_usd_bn": round(F["glas_claim_cr"] * 10 / fx["2024-07"] / 1000, 2),
    "admitted_bn_inr": round(F["claims_admitted_cr"] / 100, 1), "received_bn_inr": round(F["claims_received_cr"] / 100, 1),
    "glas_share_admitted": round(F["glas_claim_cr"] / F["claims_admitted_cr"] * 100, 1),
    "rights_fall_pct": round((1 - mark["2024-01"] / max(val.values())) * 100, 1),
    "staff_ratio": round(F["staff_2026"] / F["staff_oct2022"] * 100, 1),
    "inc_bn_inr": {y: round(inc[y] / 100, 1) for y in fys}, "exp_bn_inr": {y: round(exp[y] / 100, 1) for y in fys}, "loss_bn_inr": {y: round(loss[y] / 100, 1) for y in fys},
    "promo_bn_inr_fy22": round(promo["FY2022"] / 100, 1),
}
data = {"fin": fin, "path": path, "late": late, "fact": F, "derived": D}

# the narration depends on these; fail loudly if data.csv changes under it
assert D["peak_bn"] == 22 and max(val, key=val.get) == "2022-03", "title/b01: 22 billion in March 2022"
assert mark["2024-03"] == 0 and mark["2024-06"] == 0, "title: written down to zero (BlackRock fund, Prosus)"
assert FI["FY2022"]["spend_per_100"] == 258, "b02/b12: 258 rupees spent for every 100 that came in"
assert FI["FY2021"]["spend_per_100"] == 289 and FI["FY2020"]["spend_per_100"] == 114, "b12"
assert round(FI["FY2022"]["promo_pct"]) == 78, "b13: advertising = 78% of income"
assert D["inc_bn_inr"]["FY2022"] == 53.0 and D["exp_bn_inr"]["FY2022"] == 136.7 and D["loss_bn_inr"]["FY2022"] == 82.5, "b12"
assert 700 <= FI["FY2022"]["inc_usd_m"] <= 720, "b12/b14: about 710 million dollars"
assert 30 <= D["mult_fy22"] <= 32, "b14: about 31 times a year's income"
assert 17 <= late["FY2021"] <= 18 and 21 <= late["FY2022"] <= 22 and late["FY2023"] > 42, "b16"
assert D["rights_fall_pct"] > 98.9, "b21: 99% below the peak"
assert round(D["glas_bn_inr"]) == 114 and round(D["bcci_bn_inr"], 1) == 1.6 and 71 <= D["glas_over_bcci"] <= 73, "b28: 114 vs 1.6 billion rupees, ~72x"
assert F["glas_vote_pct"] > 99, "b28: more than 99 percent of the votes"
assert round(D["admitted_bn_inr"]) == 121, "b28: 121 billion rupees admitted"
assert 1.3 <= D["glas_usd_bn"] <= 1.4, "b28: about 1.37 billion dollars"
assert D["staff_ratio"] < 7, "b29: ~3,100 vs 50,000"
(H / "data.json").write_text(json.dumps(data, indent=1))
print(json.dumps(D, indent=1)); [print(f) for f in fin]; [print(p) for p in path]
