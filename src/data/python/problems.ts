import type { PythonProblem } from '../../types/hub';
import { PYTHON_CORE_EXTRA } from './pythonExtra';
import { PANDAS_EXTRA } from './pandasExtra';
import { STATS_EXTRA } from './statsExtra';
import { PYTHON_EXTRA_TESTS } from './extraTests';

const BASE_PYTHON_PROBLEMS: PythonProblem[] = [
  // ================= PURE PYTHON (5) =================
  {
    id: 'py-first-unique',
    title: 'First Unique Event ID',
    difficulty: 'Easy',
    role: 'Shared',
    category: 'Python',
    sourceStyle: 'LeetCode style',
    tags: ['HashMap', 'Counter'],
    prompt: 'Write `first_unique(events)` that takes a list of event IDs and returns the **first element that appears exactly once**. Return `None` if every element repeats (or the list is empty).',
    starterCode: `def first_unique(events):\n    # Your code here\n    pass\n`,
    solutionCode: `from collections import Counter\n\ndef first_unique(events):\n    counts = Counter(events)\n    for e in events:\n        if counts[e] == 1:\n            return e\n    return None\n`,
    hint: 'Pass 1 counts occurrences with a dict or `collections.Counter`. Pass 2 scans `events` in original order and returns the first with count `1`.',
    explanation: 'Two linear passes run in $O(n)$ time and $O(n)$ space — much better than calling `events.count(e)` inside a loop, which is $O(n^2)$!',
    tests: [
      { name: 'Basic unique in middle', code: 'assert first_unique(["a", "b", "a", "c", "b"]) == "c"' },
      { name: 'No unique elements', code: 'assert first_unique([1, 2, 1, 2]) is None' },
      { name: 'Empty list', code: 'assert first_unique([]) is None' },
      { name: 'First element unique', code: 'assert first_unique([9, 3, 3]) == 9' },
    ],
  },
  {
    id: 'py-valid-anagram',
    title: 'Normalized Anagram Check',
    difficulty: 'Easy',
    role: 'Shared',
    category: 'Python',
    sourceStyle: 'LeetCode style',
    tags: ['Strings', 'HashMap'],
    prompt: 'Write `is_anagram(s, t)` that returns `True` if strings `s` and `t` are anagrams **ignoring spaces and case**, and `False` otherwise.',
    starterCode: `def is_anagram(s, t):\n    # Ignore spaces and uppercase/lowercase\n    pass\n`,
    solutionCode: `from collections import Counter\n\ndef is_anagram(s, t):\n    a = s.replace(" ", "").lower()\n    b = t.replace(" ", "").lower()\n    return Counter(a) == Counter(b)\n`,
    hint: 'Strip spaces with `.replace(" ", "")`, lowercase with `.lower()`, then compare `Counter` objects.',
    explanation: 'Data cleaning before comparison mirrors real analytics work. `Counter` equality checks counts in $O(n)$ instead of sorting in $O(n \\log n)$.',
    tests: [
      { name: 'Classic phrase', code: 'assert is_anagram("Dormitory", "Dirty room") is True' },
      { name: 'Different counts', code: 'assert is_anagram("data", "date") is False' },
      { name: 'Whitespace mismatch', code: 'assert is_anagram("a b c", "cba") is True' },
    ],
  },
  {
    id: 'py-top-k-terms',
    title: 'Top K Frequent Search Terms',
    difficulty: 'Medium',
    role: 'Shared',
    category: 'Python',
    sourceStyle: 'LeetCode style',
    tags: ['Sorting', 'Counter', 'Tie-breaking'],
    prompt: 'Write `top_k_terms(queries, k)` returning the `k` most frequent strings from `queries`. Break frequency ties **alphabetically ascending**.',
    starterCode: `def top_k_terms(queries, k):\n    # Break ties alphabetically ascending\n    pass\n`,
    solutionCode: `from collections import Counter\n\ndef top_k_terms(queries, k):\n    counts = Counter(queries)\n    ranked = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))\n    return [term for term, _ in ranked[:k]]\n`,
    hint: 'Sort `(term, count)` tuples with `key=lambda p: (-p[1], p[0])`.',
    explanation: 'Negating the count sorts frequency descending while keeping the string positive sorts ties alphabetically ascending — clean Pythonic tuple sorting.',
    tests: [
      { name: 'Frequency with alphabetical tie', code: 'assert top_k_terms(["sql", "py", "sql", "py", "ml", "sql"], 2) == ["sql", "py"]' },
      { name: 'All tied', code: 'assert top_k_terms(["b", "a", "c"], 2) == ["a", "b"]' },
      { name: 'k larger than unique', code: 'assert top_k_terms(["x", "x"], 5) == ["x"]' },
    ],
  },
  {
    id: 'py-merge-intervals',
    title: 'Merge Overlapping Sessions',
    difficulty: 'Medium',
    role: 'DS Core',
    category: 'Python',
    sourceStyle: 'LeetCode style',
    tags: ['Intervals', 'Sorting'],
    prompt: 'Given a list of `[start, end]` intervals representing user activity windows, write `merge_intervals(intervals)` to merge all overlapping or touching intervals and return them sorted by start time.',
    starterCode: `def merge_intervals(intervals):\n    # Return merged list of [start, end]\n    pass\n`,
    solutionCode: `def merge_intervals(intervals):\n    if not intervals:\n        return []\n    ordered = sorted(intervals, key=lambda x: x[0])\n    merged = [[ordered[0][0], ordered[0][1]]]\n    for start, end in ordered[1:]:\n        if start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged\n`,
    hint: 'Sort by `start` first. For each interval, if `start <= merged[-1][1]`, extend the end with `max(...)`.',
    explanation: 'Sorting makes overlap detection a single linear scan — exact same intuition as computing active session duration from overlapping logs!',
    tests: [
      { name: 'Standard overlap', code: 'assert merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]]' },
      { name: 'Touching endpoints', code: 'assert merge_intervals([[1, 4], [4, 5]]) == [[1, 5]]' },
      { name: 'Unsorted and nested', code: 'assert merge_intervals([[5, 10], [1, 12]]) == [[1, 12]]' },
      { name: 'Empty input', code: 'assert merge_intervals([]) == []' },
    ],
  },
  {
    id: 'py-moving-avg',
    title: 'Sliding Window Moving Average',
    difficulty: 'Easy',
    role: 'DA Core',
    category: 'Python',
    sourceStyle: 'Original',
    tags: ['Sliding window', 'Time series'],
    prompt: 'Write `moving_average(values, window)` returning a list of rolling means of size `window` (only full windows!). For example, `moving_average([2, 4, 6, 8], 2)` returns `[3.0, 5.0, 7.0]`. Return `[]` if `window <= 0` or `window > len(values)`.',
    starterCode: `def moving_average(values, window):\n    # Return list of floats for full windows only\n    pass\n`,
    solutionCode: `def moving_average(values, window):\n    if window <= 0 or window > len(values):\n        return []\n    win_sum = sum(values[:window])\n    out = [win_sum / window]\n    for i in range(window, len(values)):\n        win_sum += values[i] - values[i - window]\n        out.append(win_sum / window)\n    return out\n`,
    hint: 'Maintain a running `win_sum`: add the entering element `values[i]` and subtract the leaving element `values[i - window]`.',
    explanation: 'Updating the running sum instead of slicing `sum(values[i:i+window])` keeps runtime $O(n)$ even on huge windows.',
    tests: [
      { name: 'Basic window 2', code: 'res = moving_average([2, 4, 6, 8], 2); assert len(res) == 3 and all(abs(a-b) < 1e-6 for a,b in zip(res, [3.0, 5.0, 7.0]))' },
      { name: 'Window equals length', code: 'assert moving_average([10, 20, 30], 3) == [20.0]' },
      { name: 'Window too large', code: 'assert moving_average([1, 2], 5) == []' },
    ],
  },

  // ================= PANDAS (5) =================
  {
    id: 'pd-customer-spend',
    title: 'Customer Spend & Order Count',
    difficulty: 'Easy',
    role: 'DA Core',
    category: 'Pandas',
    needsPandas: true,
    sourceStyle: 'DataLemur style',
    tags: ['groupby', 'agg', 'sort_values'],
    prompt: 'Write `summarize_customers(df)` taking a DataFrame with columns `user_id, order_id, amount`. Return a DataFrame with columns `user_id, total_spend, order_count`, sorted by `total_spend` **descending** (tie-break `user_id` ascending), with a clean 0-based index.',
    starterCode: `import pandas as pd\n\ndef summarize_customers(df):\n    # Return columns: user_id, total_spend, order_count\n    pass\n`,
    solutionCode: `import pandas as pd\n\ndef summarize_customers(df):\n    out = (\n        df.groupby("user_id", as_index=False)\n        .agg(total_spend=("amount", "sum"), order_count=("order_id", "nunique"))\n        .sort_values(["total_spend", "user_id"], ascending=[False, True])\n        .reset_index(drop=True)\n    )\n    return out\n`,
    hint: 'Use named aggregations: `df.groupby("user_id", as_index=False).agg(total_spend=("amount", "sum"), ...)`.',
    explanation: 'Named aggregations (`as_index=False`) give crisp flat columns straight away — a huge Data 100 staple for live Pandas rounds.',
    tests: [
      {
        name: 'Multiple orders & tie-break',
        code: `
import pandas as pd
df = pd.DataFrame({
    "user_id": [2, 1, 2, 3],
    "order_id": [10, 11, 12, 13],
    "amount": [30.0, 50.0, 20.0, 15.0],
})
res = summarize_customers(df)
assert list(res.columns) == ["user_id", "total_spend", "order_count"]
assert list(res["user_id"]) == [1, 2, 3]
assert list(res["total_spend"]) == [50.0, 50.0, 15.0]
assert list(res["order_count"]) == [1, 2, 1]
`,
      },
    ],
  },
  {
    id: 'pd-ffill-prices',
    title: 'Forward-Fill Missing Daily Prices',
    difficulty: 'Easy',
    role: 'Shared',
    category: 'Pandas',
    needsPandas: true,
    sourceStyle: 'Original',
    tags: ['ffill', 'Missing data', 'groupby'],
    prompt: 'Write `fill_prices(df)` taking columns `ticker, date, price` (possibly unsorted!). Sort by `["ticker", "date"]`, forward-fill missing `price` **within each ticker only** (never leaking prices from another ticker!), and return the sorted DataFrame with reset index.',
    starterCode: `import pandas as pd\n\ndef fill_prices(df):\n    # Sort first, then forward-fill per ticker\n    pass\n`,
    solutionCode: `import pandas as pd\n\ndef fill_prices(df):\n    out = df.sort_values(["ticker", "date"]).copy()\n    out["price"] = out.groupby("ticker")["price"].ffill()\n    return out.reset_index(drop=True)\n`,
    hint: 'Copy & sort by `["ticker", "date"]`, then assign `out["price"] = out.groupby("ticker")["price"].ffill()`.',
    explanation: 'Calling `.ffill()` without `groupby("ticker")` silently copies one stock’s price into the next stock’s leading `NaN` — classic interview trap!',
    tests: [
      {
        name: 'No cross-ticker leakage',
        code: `
import pandas as pd, numpy as np
df = pd.DataFrame({
    "ticker": ["B", "A", "A", "B", "A"],
    "date": ["2026-01-02", "2026-01-02", "2026-01-01", "2026-01-01", "2026-01-03"],
    "price": [20.0, np.nan, 100.0, np.nan, np.nan],
})
res = fill_prices(df)
a = list(res[res["ticker"] == "A"]["price"])
b = res[res["ticker"] == "B"]["price"].tolist()
assert a == [100.0, 100.0, 100.0]
assert pd.isna(b[0]) and b[1] == 20.0
`,
      },
    ],
  },
  {
    id: 'pd-best-campaign',
    title: 'Top Campaign Per Channel',
    difficulty: 'Medium',
    role: 'DA Core',
    category: 'Pandas',
    needsPandas: true,
    sourceStyle: 'Original',
    tags: ['groupby', 'sort_values', 'drop_duplicates'],
    prompt: 'Write `top_campaign_per_channel(df)` given `channel, campaign, clicks, conversions`. Compute `cvr = conversions / clicks` (0 if `clicks == 0`), and return one row per `channel` with its highest `cvr` campaign (tie-break `campaign` ascending). Columns: `channel, campaign, cvr`, sorted by `channel`.',
    starterCode: `import pandas as pd\n\ndef top_campaign_per_channel(df):\n    pass\n`,
    solutionCode: `import pandas as pd\n\ndef top_campaign_per_channel(df):\n    out = df.copy()\n    out["cvr"] = out.apply(lambda r: r["conversions"] / r["clicks"] if r["clicks"] > 0 else 0.0, axis=1)\n    out = (\n        out.sort_values(["channel", "cvr", "campaign"], ascending=[True, False, True])\n        .drop_duplicates(subset=["channel"], keep="first")\n        [["channel", "campaign", "cvr"]]\n        .reset_index(drop=True)\n    )\n    return out\n`,
    hint: 'Sort by `["channel", "cvr", "campaign"]` with `ascending=[True, False, True]`, then `drop_duplicates("channel", keep="first")`.',
    explanation: 'Sorting + `drop_duplicates(keep="first")` handles tie-breaking cleanly and deterministically compared to `idxmax()`.',
    tests: [
      {
        name: 'Zero clicks and ties',
        code: `
import pandas as pd
df = pd.DataFrame({
    "channel": ["email", "email", "seo", "seo"],
    "campaign": ["c2", "c1", "s1", "s2"],
    "clicks": [100, 100, 0, 50],
    "conversions": [10, 10, 0, 5],
})
res = top_campaign_per_channel(df)
assert list(res["channel"]) == ["email", "seo"]
assert list(res["campaign"]) == ["c1", "s2"]
assert abs(res.iloc[0]["cvr"] - 0.1) < 1e-6 and abs(res.iloc[1]["cvr"] - 0.1) < 1e-6
`,
      },
    ],
  },
  {
    id: 'pd-repeat-30d',
    title: 'Flag 30-Day Repeat Purchases',
    difficulty: 'Medium',
    role: 'DA Core',
    category: 'Pandas',
    needsPandas: true,
    sourceStyle: 'Original',
    tags: ['shift', 'datetime', 'groupby'],
    prompt: 'Given `orders(user_id, order_date)` where `order_date` is a `YYYY-MM-DD` string, write `flag_repeat_30d(df)` that returns the **count of orders** (int) placed within `<= 30` days after that same user’s immediately preceding order.',
    starterCode: `import pandas as pd\n\ndef flag_repeat_30d(df):\n    # Return an int count\n    pass\n`,
    solutionCode: `import pandas as pd\n\ndef flag_repeat_30d(df):\n    out = df.copy()\n    out["order_date"] = pd.to_datetime(out["order_date"])\n    out = out.sort_values(["user_id", "order_date"])\n    prev_date = out.groupby("user_id")["order_date"].shift(1)\n    gap_days = (out["order_date"] - prev_date).dt.days\n    return int((gap_days <= 30).sum())\n`,
    hint: 'Convert to datetime, sort by `["user_id", "order_date"]`, subtract `groupby("user_id")["order_date"].shift(1)`, and inspect `.dt.days`.',
    explanation: '`groupby().shift(1)` is the exact Pandas equivalent of SQL’s `LAG() OVER (PARTITION BY ... ORDER BY ...)`!',
    tests: [
      {
        name: 'Mixed gaps across users',
        code: `
import pandas as pd
df = pd.DataFrame({
    "user_id": [1, 1, 1, 2, 2],
    "order_date": ["2026-01-01", "2026-01-31", "2026-04-01", "2026-02-01", "2026-02-10"],
})
assert flag_repeat_30d(df) == 2
`,
      },
    ],
  },
  {
    id: 'pd-dedup-latest',
    title: 'Latest User Profile Snapshot',
    difficulty: 'Easy',
    role: 'Shared',
    category: 'Pandas',
    needsPandas: true,
    sourceStyle: 'Original',
    tags: ['drop_duplicates', 'Data cleaning'],
    prompt: 'Write `latest_profiles(df)` taking `user_id, plan, updated_at` (ISO string timestamps). Return one row per `user_id` containing their **most recent** `plan`, sorted by `user_id` ascending, with reset index.',
    starterCode: `import pandas as pd\n\ndef latest_profiles(df):\n    pass\n`,
    solutionCode: `import pandas as pd\n\ndef latest_profiles(df):\n    return (\n        df.sort_values(["user_id", "updated_at"])\n        .drop_duplicates(subset=["user_id"], keep="last")\n        .reset_index(drop=True)\n    )\n`,
    hint: 'Sort ascending by `["user_id", "updated_at"]`, then keep the `"last"` row per `user_id`.',
    explanation: 'Deduplicating CDC/event-log tables to the latest state per entity is an everyday DA & DS task.',
    tests: [
      {
        name: 'Out-of-order updates',
        code: `
import pandas as pd
df = pd.DataFrame({
    "user_id": [2, 1, 1, 2],
    "plan": ["free", "pro", "free", "team"],
    "updated_at": ["2026-01-01", "2026-03-01", "2026-01-01", "2026-02-01"],
})
res = latest_profiles(df)
assert list(res["user_id"]) == [1, 2]
assert list(res["plan"]) == ["pro", "team"]
`,
      },
    ],
  },

  // ================= STATS / ML IN PYTHON (4) =================
  {
    id: 'ds-prf1',
    title: 'Precision, Recall & F1 From Scratch',
    difficulty: 'Easy',
    role: 'DS Core',
    category: 'Stats / ML',
    sourceStyle: 'DS Screen classic',
    tags: ['Classification', 'Metrics'],
    prompt: 'Without using `sklearn`, write `clf_metrics(y_true, y_pred)` for binary `0/1` lists returning a tuple `(precision, recall, f1)`. Return `0.0` for any metric whose denominator is zero.',
    starterCode: `def clf_metrics(y_true, y_pred):\n    # Return (precision, recall, f1) as floats\n    pass\n`,
    solutionCode: `def clf_metrics(y_true, y_pred):\n    tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)\n    fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)\n    fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)\n    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0\n    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0\n    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0\n    return (precision, recall, f1)\n`,
    hint: 'Compute `tp`, `fp`, `fn` first, then guard against division by zero on every fraction.',
    explanation: 'Interviewers love asking this without sklearn to verify you remember Precision = `TP/(TP+FP)` vs Recall = `TP/(TP+FN)` (the exact same conditional probability flip as Bayes!).',
    tests: [
      { name: 'Standard case', code: 'p,r,f = clf_metrics([1,1,0,1,0], [1,0,1,1,0]); assert abs(p - 2/3) < 1e-6 and abs(r - 2/3) < 1e-6 and abs(f - 2/3) < 1e-6' },
      { name: 'All zero predictions', code: 'assert clf_metrics([1, 0], [0, 0]) == (0.0, 0.0, 0.0)' },
      { name: 'Perfect classifier', code: 'assert clf_metrics([1, 0, 1], [1, 0, 1]) == (1.0, 1.0, 1.0)' },
    ],
  },
  {
    id: 'ds-ab-zstat',
    title: 'Two-Proportion A/B Z-Statistic',
    difficulty: 'Medium',
    role: 'DS Core',
    category: 'Stats / ML',
    sourceStyle: 'DS Screen classic',
    tags: ['A/B testing', 'Hypothesis test'],
    prompt: 'Write `ab_z_stat(conv_a, n_a, conv_b, n_b)` returning the **pooled two-proportion z-statistic** for testing $H_0: p_B = p_A$ (`(p_b - p_a) / SE_pooled`, positive when B beats A). Return `0.0` if `SE == 0`.',
    starterCode: `import math\n\ndef ab_z_stat(conv_a, n_a, conv_b, n_b):\n    # Return (p_b - p_a) / sqrt(p_pool*(1-p_pool)*(1/n_a + 1/n_b))\n    pass\n`,
    solutionCode: `import math\n\ndef ab_z_stat(conv_a, n_a, conv_b, n_b):\n    p_a = conv_a / n_a\n    p_b = conv_b / n_b\n    p_pool = (conv_a + conv_b) / (n_a + n_b)\n    se = math.sqrt(p_pool * (1 - p_pool) * (1 / n_a + 1 / n_b))\n    return (p_b - p_a) / se if se > 0 else 0.0\n`,
    hint: 'Under $H_0: p_A = p_B$, pool the proportions into `p_pool = (conv_a + conv_b) / (n_a + n_b)`.',
    explanation: 'Connects directly to Stat 134: under the null, both groups share the same Bernoulli variance $p(1-p)$, so `Var(p_hat_B - p_hat_A) = p(1-p)(1/n_A + 1/n_B)`.',
    tests: [
      { name: 'Positive lift', code: 'z = ab_z_stat(100, 1000, 130, 1000); assert abs(z - 2.102741) < 1e-4' },
      { name: 'Identical rates', code: 'assert abs(ab_z_stat(50, 500, 50, 500)) < 1e-9' },
      { name: 'Zero variance edge case', code: 'assert ab_z_stat(0, 100, 0, 100) == 0.0' },
    ],
  },
  {
    id: 'ds-weighted-stats',
    title: 'Sample Mean & Variance (ddof=1)',
    difficulty: 'Easy',
    role: 'DS Core',
    category: 'Stats / ML',
    needsNumpy: true,
    sourceStyle: 'Original',
    tags: ['NumPy', 'Variance'],
    prompt: 'Write `mean_and_var(xs)` using Python or NumPy returning `(mean, sample_var)` where `sample_var` divides by `n - 1` (Bessel’s correction, `ddof=1`).',
    starterCode: `import numpy as np\n\ndef mean_and_var(xs):\n    pass\n`,
    solutionCode: `import numpy as np\n\ndef mean_and_var(xs):\n    arr = np.asarray(xs, dtype=float)\n    return (float(arr.mean()), float(arr.var(ddof=1)))\n`,
    hint: 'NumPy defaults to `ddof=0`! Remember to pass `ddof=1` for unbiased sample variance.',
    explanation: 'Forgetting `ddof=1` in NumPy (whereas Pandas defaults to `ddof=1`!) is a sneaky real-world bug.',
    tests: [
      { name: 'Known vector', code: 'm, v = mean_and_var([2, 4, 4, 4, 5, 5, 7, 9]); assert abs(m - 5.0) < 1e-6 and abs(v - 32/7) < 1e-6' },
      { name: 'Two points', code: 'm, v = mean_and_var([10, 20]); assert abs(m - 15.0) < 1e-6 and abs(v - 50.0) < 1e-6' },
    ],
  },
  {
    id: 'ds-bootstrap-ci',
    title: 'Bootstrap 95% Confidence Interval',
    difficulty: 'Medium',
    role: 'DS Core',
    category: 'Stats / ML',
    needsNumpy: true,
    sourceStyle: 'Data 8 / DS classic',
    tags: ['Bootstrap', 'NumPy', 'Resampling'],
    prompt: 'Write `bootstrap_mean_ci(data, n_boot=1000, seed=42)` that resamples `data` **with replacement** `n_boot` times using `rng = np.random.default_rng(seed)` and returns `(low, high)` at the `2.5`th and `97.5`th percentiles of the bootstrap means.',
    starterCode: `import numpy as np\n\ndef bootstrap_mean_ci(data, n_boot=1000, seed=42):\n    rng = np.random.default_rng(seed)\n    pass\n`,
    solutionCode: `import numpy as np\n\ndef bootstrap_mean_ci(data, n_boot=1000, seed=42):\n    arr = np.asarray(data, dtype=float)\n    rng = np.random.default_rng(seed)\n    samples = rng.choice(arr, size=(n_boot, len(arr)), replace=True)\n    means = samples.mean(axis=1)\n    low, high = np.percentile(means, [2.5, 97.5])\n    return (float(low), float(high))\n`,
    hint: 'Vectorize it in one line: `rng.choice(arr, size=(n_boot, len(arr)), replace=True).mean(axis=1)`.',
    explanation: 'Straight from Data 8 into DS interviews! Vectorizing `(n_boot, n)` avoids slow Python loops and produces clean percentile bounds.',
    tests: [
      { name: 'Contains true mean and ordered', code: 'lo, hi = bootstrap_mean_ci([10, 12, 14, 16, 18, 20], n_boot=1000, seed=42); assert lo < 15 < hi and 10 <= lo and hi <= 20' },
      { name: 'Constant data collapses', code: 'lo, hi = bootstrap_mean_ci([7, 7, 7, 7], n_boot=200, seed=1); assert abs(lo - 7.0) < 1e-6 and abs(hi - 7.0) < 1e-6' },
    ],
  },
];

const RAW_PYTHON_PROBLEMS: PythonProblem[] = [
  ...BASE_PYTHON_PROBLEMS.filter((p) => p.category === 'Python'),
  ...PYTHON_CORE_EXTRA,
  ...BASE_PYTHON_PROBLEMS.filter((p) => p.category === 'Pandas'),
  ...PANDAS_EXTRA,
  ...BASE_PYTHON_PROBLEMS.filter((p) => p.category === 'Stats / ML'),
  ...STATS_EXTRA,
];

export const PYTHON_PROBLEMS: PythonProblem[] = RAW_PYTHON_PROBLEMS.map((p) => ({
  ...p,
  tests: [...p.tests, ...(PYTHON_EXTRA_TESTS[p.id] ?? [])],
}));
