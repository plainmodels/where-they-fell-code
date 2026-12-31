"""Write wf06/data.json from data.csv (the single data source).

    python3 build_data.py

data.csv has one sourced row per number. SEC EDGAR refuses automated clients without a contact address, so every filing
figure here was read from a reputable copy or quote of the filing (company releases, Crunchbase News, CNBC, Axios, Reuters,
The Real Deal, StockAnalysis's 10-K tables); each row names the copy it came from. Net loss is the consolidated net loss
(including non-controlling interests) in every year, so 2016-2018 (S-1) and 2019-2022 (WeWork Inc. filings) are on the same
basis; 2019-2022 are rounded to $0.1bn as the filings and reports state them. Everything we narrate as a comparison is
computed here and asserted below, so the script fails loudly if data.csv changes under it. Nothing is inflation-adjusted.
"""
import csv, json, pathlib
H = pathlib.Path(__file__).resolve().parent
rows = list(csv.DictReader(open(H / "data.csv")))
ser = lambda s: {int(r["period"]): float(r["value"]) for r in rows if r["series"] == s}
F = {r["period"]: float(r["value"]) for r in rows if r["series"] == "fact"}
rev, nl, mem = ser("revenue"), ser("net_loss"), ser("members")
YRS = list(range(2016, 2023))
years = [{"y": y, "rev": round(rev[y] / 1000, 4), "nl": round(nl[y] / 1000, 4), "ratio": round(-nl[y] / rev[y], 3)} for y in YRS]
Y = {d["y"]: d for d in years}

sum_rev = sum(rev[y] for y in YRS) / 1000; sum_nl = -sum(nl[y] for y in YRS) / 1000
class_a_post = F["class_a_pre_split"] / F["reverse_split"] / 1e6                      # million shares after the 1-for-40 split
mv_check_m = class_a_post * F["close_nov3_2023"]
D = {
    "sum_rev_bn": round(sum_rev, 2), "sum_nl_bn": round(sum_nl, 2), "lost_per_100": round(sum_nl / sum_rev * 100, 1),
    "loss_gt_rev_years": [y for y in YRS if -nl[y] > rev[y]],
    "loss_per_day_2018_m": round(-nl[2018] / 365, 2), "loss_per_day_h1_2019_m": round(-ser("net_loss_h1")[2019] / 181, 2),
    "loss_per_member_2018": round(-nl[2018] * 1e6 / mem[2018]), "loss_per_member_2021": round(-nl[2021] * 1e6 / F["members_end2021"]),
    "opcf_per_day_2021_m": round(-F["opcf_2021_bn"] * 1000 / 365, 2),
    "lease_to_backlog": round(F["lease_obligations_bn"] / F["backlog_bn"], 1),
    "lease_years_of_2018_rev": round(F["lease_obligations_bn"] * 1000 / rev[2018], 1),
    "lease_vs_val_bn": round(F["lease_obligations_bn"] - F["val_jan2019_bn"], 1),
    "class_a_post_split_m": round(class_a_post, 2), "mv_check_m": round(mv_check_m, 1),
    "fall_pct": round((1 - F["mv_nov3_2023_m"] / 1000 / F["val_jan2019_bn"]) * 100, 3),
    "fall_from_spac_open_pct": round((1 - F["close_nov3_2023"] / (F["first_day_close"] * F["reverse_split"])) * 100, 2),
    "liab_minus_assets_bn": round(F["ch11_liabilities_bn"] - F["ch11_assets_bn"], 2),
    "rev_growth_2017": round(rev[2017] / rev[2016], 2), "rev_growth_2018": round(rev[2018] / rev[2017], 2),
    "rev_drop_2021_pct": round((1 - rev[2021] / rev[2020]) * 100, 1),
    "yardi_share_of_new_money_pct": round(F["exit_yardi_m"] / F["exit_new_money_m"] * 100),
}
ladder = [  # the price put on WeWork at each moment, in USD million; each is a different kind of number, labelled as such
    {"d": "AUG 2017", "kind": "private round, as reported", "v": F["val_2017_bn"] * 1000},
    {"d": "JAN 2019", "kind": "SoftBank deal, as reported", "v": F["val_jan2019_bn"] * 1000, "hot": True},
    {"d": "OCT 2019", "kind": "SoftBank rescue, as reported (WSJ)", "v": F["val_oct2019_bn"] * 1000},
    {"d": "MAR 2020", "kind": "SoftBank's own estimate", "v": F["val_mar2020_bn"] * 1000},
    {"d": "MAR 2021", "kind": "SPAC deal, including debt", "v": F["val_spac_bn"] * 1000},
    {"d": "3 NOV 2023", "kind": "stock market, last close before bankruptcy", "v": F["mv_nov3_2023_m"], "hot": True},
]
data = {"years": years, "fact": F, "derived": D, "ladder": ladder,
        "h1_2019": {"rev": ser("revenue_h1")[2019] / 1000, "nl": ser("net_loss_h1")[2019] / 1000}}

# the narration depends on these; fail loudly if data.csv changes under it
assert F["val_jan2019_bn"] == 47 and 44 <= F["mv_nov3_2023_m"] <= 45.5 and 43.5 <= mv_check_m <= 45.5, "title/b01/b02/b26: $47bn and about $45m"
assert D["fall_pct"] > 99.9, "b26: a fall of more than 99.9 percent"
assert 1.9 <= D["rev_growth_2017"] <= 2.2 and 1.9 <= D["rev_growth_2018"] <= 2.2, "b07/b34: revenue doubled each year"
assert D["loss_gt_rev_years"] == [2017, 2018, 2019, 2020, 2021], "b22/b34: in five of the seven years the net loss was bigger than revenue"
assert round(D["sum_rev_bn"], 1) == 15.8 and round(D["sum_nl_bn"], 1) == 17.8 and 111 <= D["lost_per_100"] <= 113, "b23: 15.8 in, 17.8 lost, about 112 per 100"
assert round(D["loss_per_day_2018_m"], 1) == 5.3 and 4750 <= D["loss_per_member_2018"] <= 4850, "b12: 5.3m a day, about 4,800 per membership"
assert D["lease_to_backlog"] == 11.8 and round(D["lease_years_of_2018_rev"]) == 26, "b13: 11.8 to 1; about 26 years of 2018 revenue"
assert abs(D["lease_vs_val_bn"]) < 0.5, "b14: the rent was almost exactly the January valuation"
assert round(F["ch11_assets_bn"], 1) == 15.1 and round(F["ch11_liabilities_bn"], 1) == 18.7, "b27"
assert round(rev[2020] / 1000, 2) == 3.42 and round(rev[2021] / 1000, 2) == 2.57 and nl[2021] == -4600, "b22"
assert round(rev[2016]) == 436 and rev[2017] == 886 and round(rev[2018] / 1000, 2) == 1.82, "b07"
assert round(-nl[2016]) == 430 and round(-nl[2017]) == 934 and round(-nl[2018] / 1000, 2) == 1.93, "b11"
assert max(rev.values()) == rev[2019] and round(rev[2019] / 1000, 1) == 3.5, "b31: revenue grew to about 3.5 billion"
assert min(nl.values()) == nl[2021], "b31: losses peaked at 4.6bn in 2021"
assert round(D["class_a_post_split_m"], 1) == 52.8, "b26: about 52.8 million shares"
assert 70 <= D["yardi_share_of_new_money_pct"] <= 76, "b29: 337 of 450 million"
(H / "data.json").write_text(json.dumps(data, indent=1))
print("data.json:", len(years), "years"); print(json.dumps(D, indent=1))
for d in years: print(d)
