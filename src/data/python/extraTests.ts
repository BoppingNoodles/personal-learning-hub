import type { PythonTestCase } from '../../types/hub';

/** Two additional edge-case tests for every previously single-test Python problem. */
export const PYTHON_EXTRA_TESTS: Record<string, PythonTestCase[]> = {
  'pd-customer-spend': [
    {
      name: 'Counts distinct order IDs',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[5,5,5],"order_id":[1,1,2],"amount":[10.0,15.0,25.0]})\nres = summarize_customers(df)\nassert list(res["total_spend"]) == [50.0]\nassert list(res["order_count"]) == [2]',
    },
    {
      name: 'Single customer',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[9],"order_id":[100],"amount":[42.5]})\nres = summarize_customers(df)\nassert res.iloc[0]["user_id"] == 9 and res.iloc[0]["total_spend"] == 42.5 and res.iloc[0]["order_count"] == 1',
    },
  ],
  'pd-ffill-prices': [
    {
      name: 'No cross-ticker leakage',
      code: 'import pandas as pd, numpy as np\ndf = pd.DataFrame({"ticker":["A","B","B"],"date":["2026-01-01","2026-01-01","2026-01-02"],"price":[99.0,np.nan,np.nan]})\nres = fill_prices(df)\nassert res[res["ticker"]=="B"]["price"].isna().all()',
    },
    {
      name: 'Multiple consecutive NaNs filled',
      code: 'import pandas as pd, numpy as np\ndf = pd.DataFrame({"ticker":["X","X","X","X"],"date":["2026-01-04","2026-01-01","2026-01-03","2026-01-02"],"price":[np.nan,5.0,np.nan,np.nan]})\nres = fill_prices(df)\nassert list(res["price"]) == [5.0,5.0,5.0,5.0]',
    },
  ],
  'pd-best-campaign': [
    {
      name: 'All zero clicks yields 0.0',
      code: 'import pandas as pd\ndf = pd.DataFrame({"channel":["web","web"],"campaign":["b","a"],"clicks":[0,0],"conversions":[0,0]})\nres = top_campaign_per_channel(df)\nassert list(res["campaign"]) == ["a"] and res.iloc[0]["cvr"] == 0.0',
    },
    {
      name: 'Higher CVR beats volume',
      code: 'import pandas as pd\ndf = pd.DataFrame({"channel":["ads","ads"],"campaign":["big","sharp"],"clicks":[1000,20],"conversions":[100,10]})\nres = top_campaign_per_channel(df)\nassert list(res["campaign"]) == ["sharp"] and abs(res.iloc[0]["cvr"] - 0.5) < 1e-6',
    },
  ],
  'pd-repeat-30d': [
    {
      name: '31-day gap does not count',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[1,1,1],"order_date":["2026-01-01","2026-02-01","2026-03-03"]})\nassert flag_repeat_30d(df) == 1',
    },
    {
      name: 'Unsorted dates & single-order users',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[2,1,1,3],"order_date":["2026-01-01","2026-05-10","2026-05-01","2026-06-01"]})\nassert flag_repeat_30d(df) == 1',
    },
  ],
  'pd-dedup-latest': [
    {
      name: 'Unsorted multiple updates',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[1,1,1],"plan":["a","c","b"],"updated_at":["2026-01-01","2026-06-01","2026-03-01"]})\nres = latest_profiles(df)\nassert list(res["plan"]) == ["c"] and len(res) == 1',
    },
    {
      name: 'Single row unchanged',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[7],"plan":["pro"],"updated_at":["2026-04-04"]})\nres = latest_profiles(df)\nassert list(res["user_id"]) == [7] and list(res["plan"]) == ["pro"]',
    },
  ],
  'pd-filter-q1-orders': [
    {
      name: 'Boundary amount=100 and Jan 1',
      code: 'import pandas as pd\ndf = pd.DataFrame({"order_id":[1,2,3],"order_date":["2026-01-01","2025-12-31","2026-02-01"],"amount":[100,500,99.99],"status":["completed","completed","completed"]})\nout = q1_big_orders(df)\nassert list(out["order_id"]) == [1]',
    },
    {
      name: 'No matching rows returns empty',
      code: 'import pandas as pd\ndf = pd.DataFrame({"order_id":[1],"order_date":["2026-06-01"],"amount":[500],"status":["completed"]})\nout = q1_big_orders(df)\nassert len(out) == 0',
    },
  ],
  'pd-pct-missing': [
    {
      name: 'Tie-breaks column name alphabetically',
      code: 'import pandas as pd\ndf = pd.DataFrame({"z":[None,1],"a":[None,1],"m":[1,2]})\nout = missing_rates(df)\nassert list(out["column"]) == ["a", "z"] and list(out["missing_pct"]) == [50.0, 50.0]',
    },
    {
      name: 'No missing values returns empty',
      code: 'import pandas as pd\ndf = pd.DataFrame({"a":[1,2],"b":[3,4]})\nout = missing_rates(df)\nassert len(out) == 0 and list(out.columns) == ["column", "missing_pct"]',
    },
  ],
  'pd-pivot-channel-month': [
    {
      name: 'Single channel single month',
      code: 'import pandas as pd\ndf = pd.DataFrame({"channel":["app"],"month":["Mar"],"revenue":[42.0]})\np = revenue_pivot(df)\nassert p.shape == (1, 1) and p.loc["app", "Mar"] == 42.0',
    },
    {
      name: 'Fills multiple missing cells with 0',
      code: 'import pandas as pd\ndf = pd.DataFrame({"channel":["a","b","c"],"month":["M1","M2","M3"],"revenue":[1.0,2.0,3.0]})\np = revenue_pivot(df)\nassert p.loc["a", "M2"] == 0.0 and p.loc["c", "M1"] == 0.0 and p.loc["b", "M2"] == 2.0',
    },
  ],
  'pd-clean-currency': [
    {
      name: 'Negative and decimal values',
      code: 'import pandas as pd\ns = pd.Series(["-12.50", " $0.99 ", "1,000,000"])\nout = parse_revenue(s)\nassert abs(out.iloc[0] + 12.5) < 1e-6 and abs(out.iloc[1] - 0.99) < 1e-6 and abs(out.iloc[2] - 1e6) < 1e-6',
    },
    {
      name: 'Handles None and whitespace only',
      code: 'import pandas as pd\ns = pd.Series([None, "   ", "$--"])\nout = parse_revenue(s)\nassert out.isna().all()',
    },
  ],
  'pd-merge-left-unmatched': [
    {
      name: 'All users ordered returns empty',
      code: 'import pandas as pd\nu = pd.DataFrame({"user_id":[1,2],"name":["A","B"]})\no = pd.DataFrame({"order_id":[1,2],"user_id":[1,2]})\nout = non_buyers(u, o)\nassert len(out) == 0',
    },
    {
      name: 'Empty orders returns all sorted',
      code: 'import pandas as pd\nu = pd.DataFrame({"user_id":[3,1],"name":["C","A"]})\no = pd.DataFrame({"order_id":[],"user_id":[]}).astype({"order_id":int,"user_id":int})\nout = non_buyers(u, o)\nassert list(out["user_id"]) == [1, 3]',
    },
  ],
  'pd-value-share': [
    {
      name: 'Preserves original row order',
      code: 'import pandas as pd\ndf = pd.DataFrame({"category":["B","A","B","A"],"revenue":[10.0,30.0,40.0,10.0]})\nout = add_category_share(df)\nassert list(out["cat_share"]) == [0.2, 0.75, 0.8, 0.25]',
    },
    {
      name: 'Rounding to 4 decimals',
      code: 'import pandas as pd\ndf = pd.DataFrame({"category":["X","X","X"],"revenue":[1.0,1.0,1.0]})\nout = add_category_share(df)\nassert list(out["cat_share"]) == [0.3333, 0.3333, 0.3333]',
    },
  ],
  'pd-rolling-3-user': [
    {
      name: 'Single order per user',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[2,1],"order_date":["2026-01-01","2026-01-02"],"amount":[50.0,25.0]})\nout = user_rolling_mean(df)\nassert list(out["user_id"]) == [1, 2] and list(out["roll_avg_3"]) == [25.0, 50.0]',
    },
    {
      name: 'Window drops oldest after 3',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[1,1,1,1,1],"order_date":["d1","d2","d3","d4","d5"],"amount":[0.0,0.0,0.0,30.0,30.0]})\nout = user_rolling_mean(df)\nassert list(out["roll_avg_3"]) == [0.0,0.0,0.0,10.0,20.0]',
    },
  ],
  'pd-mom-pct-change': [
    {
      name: 'Two equal months gives 0.0%',
      code: 'import pandas as pd\ndf = pd.DataFrame({"month":["2026-01","2026-02"],"revenue":[100.0,100.0]})\nout = mom_growth(df)\nassert pd.isna(out.loc[0, "mom_pct"]) and out.loc[1, "mom_pct"] == 0.0',
    },
    {
      name: 'Year boundary rollover',
      code: 'import pandas as pd\ndf = pd.DataFrame({"month":["2027-01","2026-12"],"revenue":[120.0,80.0]})\nout = mom_growth(df)\nassert list(out["month"]) == ["2026-12","2027-01"] and out.loc[1, "mom_pct"] == 50.0',
    },
  ],
  'pd-session-duration': [
    {
      name: 'Over 24 hours does not wrap',
      code: 'import pandas as pd\ndf = pd.DataFrame({"session_id":[1,1],"ts":["2026-01-01 00:00:00","2026-01-02 01:00:00"]})\nout = session_durations(df)\nassert list(out["duration_sec"]) == [90000.0]',
    },
    {
      name: 'Unsorted events & session IDs',
      code: 'import pandas as pd\ndf = pd.DataFrame({"session_id":[5,2,5,5],"ts":["2026-01-01 10:05:00","2026-01-01 08:00:00","2026-01-01 10:00:00","2026-01-01 10:02:00"]})\nout = session_durations(df)\nassert list(out["session_id"]) == [2, 5] and list(out["duration_sec"]) == [0.0, 300.0] and list(out["event_count"]) == [1, 3]',
    },
  ],
  'pd-cohort-retention': [
    {
      name: 'Zero retention fills 0.0',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[1,2,2],"dt":["2026-01-05","2026-02-01","2026-03-01"]})\nr = cohort_retention(df)\nassert r.loc["2026-01", 0] == 1.0 and r.loc["2026-01", 1] == 0.0 and r.loc["2026-02", 1] == 1.0',
    },
    {
      name: 'Deduplicates same-month events',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[1,1,1,2],"dt":["2026-05-01","2026-05-20","2026-06-05","2026-05-10"]})\nr = cohort_retention(df)\nassert r.loc["2026-05", 0] == 1.0 and r.loc["2026-05", 1] == 0.5',
    },
  ],
  'pd-iqr-outliers': [
    {
      name: 'Low-end outlier & no mutation',
      code: 'import pandas as pd\ndf = pd.DataFrame({"segment":["S"]*5,"value":[-100,10,11,12,13]})\nout = flag_outliers(df)\nassert list(out["is_outlier"]) == [True,False,False,False,False] and "is_outlier" not in df.columns',
    },
    {
      name: 'Uniform values have no outliers',
      code: 'import pandas as pd\ndf = pd.DataFrame({"segment":["A"]*4,"value":[5,5,5,5]})\nout = flag_outliers(df)\nassert not out["is_outlier"].any()',
    },
  ],
  'pd-asof-join-price': [
    {
      name: 'Exact timestamp match counts',
      code: 'import pandas as pd\nt = pd.DataFrame({"trade_id":[2,1],"ticker":["A","A"],"ts":["2026-01-01 10:00","2026-01-01 09:00"]})\nq = pd.DataFrame({"ticker":["A","A"],"ts":["2026-01-01 10:00","2026-01-01 09:00"],"price":[20.0,10.0]})\nout = attach_latest_price(t, q)\nassert list(out["trade_id"]) == [1, 2] and list(out["price"]) == [10.0, 20.0]',
    },
    {
      name: 'Does not leak across tickers',
      code: 'import pandas as pd\nt = pd.DataFrame({"trade_id":[1],"ticker":["Z"],"ts":["2026-01-01 12:00"]})\nq = pd.DataFrame({"ticker":["A"],"ts":["2026-01-01 11:00"],"price":[50.0]})\nout = attach_latest_price(t, q)\nassert pd.isna(out.loc[0, "price"])',
    },
  ],
  'pd-ordered-funnel': [
    {
      name: 'Equal timestamps do not advance',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[1,1,1],"step":["visit","signup","buy"],"ts":["2026-01-01 10:00","2026-01-01 10:00","2026-01-01 10:00"]})\nassert ordered_funnel(df) == {"visit": 1, "signup": 0, "buy": 0}',
    },
    {
      name: 'Second valid signup unlocks buy',
      code: 'import pandas as pd\ndf = pd.DataFrame({"user_id":[1,1,1,1],"step":["signup","visit","signup","buy"],"ts":["2026-01-01 09:00","2026-01-01 10:00","2026-01-01 10:05","2026-01-01 10:10"]})\nassert ordered_funnel(df) == {"visit": 1, "signup": 1, "buy": 1}',
    },
  ],
  'ds-zscore-no-leak': [
    {
      name: 'Shifted test distribution stays un-centered',
      code: 'tr, te = scale_train_test([0, 2], [2, 4, 6])\nassert tr == [-1.0, 1.0]\nassert te == [1.0, 3.0, 5.0]',
    },
    {
      name: 'Single test value equals train mean -> 0.0',
      code: 'tr, te = scale_train_test([10, 10, 20, 20], [15])\nassert tr == [-1.0, -1.0, 1.0, 1.0]\nassert te == [0.0]',
    },
  ],
};
