import type { SqlProblem } from '../../types/hub';

export const SQL_HARD_EXTRA: SqlProblem[] = [
  {
    id: 'sql-longest-streak',
    title: 'Longest Login Streak Per User',
    difficulty: 'Hard',
    role: 'DS Core',
    sourceStyle: 'DataLemur style',
    tags: ['Gaps & Islands', 'ROW_NUMBER', 'Window'],
    prompt: 'Given `user_logins` (deduplicate multiple logins on the same day), return each `user_id` and their **longest consecutive-day login streak** as `max_streak`. Order by `max_streak` descending, `user_id` ascending.',
    schemaSql: `
      CREATE TABLE user_logins (
        user_id INTEGER,
        login_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO user_logins VALUES
      (1, '2026-01-01'), (1, '2026-01-01'), (1, '2026-01-02'), (1, '2026-01-03'),
      (1, '2026-01-06'), (1, '2026-01-07'),
      (2, '2026-01-01'), (2, '2026-01-03'), (2, '2026-01-04'),
      (3, '2026-01-10');
    `,
    hiddenSeedSql: `
      INSERT INTO user_logins VALUES
      (10, '2026-02-27'), (10, '2026-02-28'), (10, '2026-03-01'), (10, '2026-03-02'),
      (11, '2026-02-01'), (11, '2026-02-01');
    `,
    tables: [{ name: 'user_logins', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'login_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, max_streak\nWITH dedup AS (\n  SELECT DISTINCT user_id, login_date FROM user_logins\n)\nSELECT \nFROM dedup\n`,
    solutionSql: `
WITH dedup AS (
  SELECT DISTINCT user_id, login_date FROM user_logins
),
islands AS (
  SELECT
    user_id,
    julianday(login_date) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM dedup
),
streaks AS (
  SELECT user_id, grp, COUNT(*) AS streak_len
  FROM islands
  GROUP BY user_id, grp
)
SELECT user_id, MAX(streak_len) AS max_streak
FROM streaks
GROUP BY user_id
ORDER BY max_streak DESC, user_id ASC;
    `.trim(),
    hint: 'Deduplicate `(user_id, login_date)`, subtract `ROW_NUMBER()` from `julianday(login_date)` to form constant island IDs, then group.',
    explanation: 'Consecutive dates increment by 1 alongside `ROW_NUMBER()`, so their difference stays constant across the entire streak — even over month boundaries like Feb 28 → Mar 1.',
  },
  {
    id: 'sql-cumulative-spend-cap',
    title: 'Last Person to Fit in Budget',
    difficulty: 'Hard',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['SUM OVER', 'Window', 'LIMIT'],
    prompt: 'People in `queue` join in `turn` order, each costing `cost`. Return the `person_name` of the **last person** who can join without the cumulative cost exceeding **`1000`**.',
    schemaSql: `
      CREATE TABLE queue (
        person_id INTEGER PRIMARY KEY,
        person_name TEXT,
        cost INTEGER,
        turn INTEGER
      );
    `,
    seedSql: `
      INSERT INTO queue VALUES
      (5, 'Alice', 250, 1),
      (4, 'Bob', 175, 5),
      (3, 'Alex', 350, 2),
      (6, 'John Cena', 400, 3),
      (1, 'Winston', 500, 6),
      (2, 'Marie', 200, 4);
    `,
    hiddenSeedSql: `
      INSERT INTO queue VALUES
      (1, 'A', 400, 1),
      (2, 'B', 600, 2),
      (3, 'C', 100, 3);
    `,
    tables: [{ name: 'queue', columns: [{ name: 'person_id', type: 'INTEGER' }, { name: 'person_name', type: 'TEXT' }, { name: 'cost', type: 'INTEGER' }, { name: 'turn', type: 'INTEGER' }] }],
    orderSensitive: false,
    starterSql: `-- Return: person_name\nWITH running AS (\n  SELECT person_name, turn,\n    SUM(cost) OVER (ORDER BY turn) AS total_cost\n  FROM queue\n)\nSELECT \nFROM running\n`,
    solutionSql: `
WITH running AS (
  SELECT
    person_name,
    turn,
    SUM(cost) OVER (ORDER BY turn ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS total_cost
  FROM queue
)
SELECT person_name
FROM running
WHERE total_cost <= 1000
ORDER BY turn DESC
LIMIT 1;
    `.trim(),
    hint: 'Compute running `SUM(cost)` ordered by `turn`, filter `total_cost <= 1000`, and take the row with the largest `turn`.',
    explanation: 'Be sure to order the final step by `turn DESC` (not `person_id`), because `person_id` is unsorted relative to the queue.',
  },
  {
    id: 'sql-yoy-growth-gaps',
    title: 'YoY Growth Handling Missing Years',
    difficulty: 'Hard',
    role: 'DA Core',
    sourceStyle: 'DataLemur style',
    tags: ['Self-Join', 'LAG', 'ROUND'],
    prompt: 'Using `annual_rev`, return `product_id`, `year`, `revenue`, `prev_year_rev`, and `yoy_pct` (percentage change from **`year - 1`**, rounded to 2 decimals). If `year - 1` is missing, leave `prev_year_rev` and `yoy_pct` as `NULL`. Order by `product_id`, `year`.',
    schemaSql: `
      CREATE TABLE annual_rev (
        product_id INTEGER,
        year INTEGER,
        revenue REAL
      );
    `,
    seedSql: `
      INSERT INTO annual_rev VALUES
      (1, 2023, 100),
      (1, 2024, 150),
      (1, 2026, 200),
      (2, 2024, 80),
      (2, 2025, 100);
    `,
    hiddenSeedSql: `
      INSERT INTO annual_rev VALUES
      (5, 2022, 50),
      (5, 2024, 100),
      (5, 2025, 125);
    `,
    tables: [{ name: 'annual_rev', columns: [{ name: 'product_id', type: 'INTEGER' }, { name: 'year', type: 'INTEGER' }, { name: 'revenue', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: product_id, year, revenue, prev_year_rev, yoy_pct\nSELECT cur.product_id, cur.year, cur.revenue\nFROM annual_rev cur\n`,
    solutionSql: `
SELECT
  cur.product_id,
  cur.year,
  cur.revenue,
  prev.revenue AS prev_year_rev,
  ROUND(100.0 * (cur.revenue - prev.revenue) / prev.revenue, 2) AS yoy_pct
FROM annual_rev cur
LEFT JOIN annual_rev prev
  ON prev.product_id = cur.product_id
 AND prev.year = cur.year - 1
ORDER BY cur.product_id, cur.year;
    `.trim(),
    hint: 'A naive `LAG()` compares `2026` to `2024`! Instead, `LEFT JOIN` on `prev.year = cur.year - 1`.',
    explanation: 'Missing-year gaps are a classic trap in YoY growth questions: joining strictly on `year - 1` guarantees apples-to-apples annual comparisons.',
  },
  {
    id: 'sql-percentile-90',
    title: '90th Percentile Delivery Time',
    difficulty: 'Hard',
    role: 'DS Core',
    sourceStyle: 'Original',
    tags: ['PERCENTILE', 'ROW_NUMBER', 'Window'],
    prompt: 'SQLite has no built-in `PERCENTILE_CONT`. Using the nearest-rank definition $\\lceil 0.9 \\cdot n \\rceil$, return each `city` and its 90th-percentile `minutes` as `p90_minutes`. Order by `city` ascending.',
    schemaSql: `
      CREATE TABLE deliveries (
        delivery_id INTEGER PRIMARY KEY,
        city TEXT,
        minutes INTEGER
      );
    `,
    seedSql: `
      INSERT INTO deliveries VALUES
      (1, 'SF', 12), (2, 'SF', 15), (3, 'SF', 18), (4, 'SF', 20), (5, 'SF', 22),
      (6, 'SF', 25), (7, 'SF', 28), (8, 'SF', 30), (9, 'SF', 40), (10, 'SF', 55),
      (11, 'LA', 20), (12, 'LA', 25), (13, 'LA', 30), (14, 'LA', 35), (15, 'LA', 60);
    `,
    hiddenSeedSql: `
      INSERT INTO deliveries VALUES
      (1, 'NY', 10), (2, 'NY', 20), (3, 'NY', 30), (4, 'NY', 40), (5, 'NY', 50),
      (6, 'NY', 60), (7, 'NY', 70), (8, 'NY', 80), (9, 'NY', 90), (10, 'NY', 100);
    `,
    tables: [{ name: 'deliveries', columns: [{ name: 'delivery_id', type: 'INTEGER' }, { name: 'city', type: 'TEXT' }, { name: 'minutes', type: 'INTEGER' }] }],
    orderSensitive: true,
    starterSql: `-- Return: city, p90_minutes\nWITH ordered AS (\n  SELECT city, minutes,\n    ROW_NUMBER() OVER (PARTITION BY city ORDER BY minutes) AS rn,\n    COUNT(*) OVER (PARTITION BY city) AS n\n  FROM deliveries\n)\nSELECT \nFROM ordered\n`,
    solutionSql: `
WITH ordered AS (
  SELECT
    city,
    minutes,
    ROW_NUMBER() OVER (PARTITION BY city ORDER BY minutes) AS rn,
    COUNT(*) OVER (PARTITION BY city) AS n
  FROM deliveries
)
SELECT city, minutes AS p90_minutes
FROM ordered
WHERE rn = CAST((9 * n + 9) / 10 AS INTEGER)
ORDER BY city;
    `.trim(),
    hint: 'For integer `n`, $\\lceil 0.9 \\cdot n \\rceil$ equals integer division `(9 * n + 9) / 10`.',
    explanation: 'Integer ceiling `(9 * n + 9) / 10` avoids floating-point rounding bugs like `0.9 * 10 = 9.0000000001` rounding up to `10`.',
  },
  {
    id: 'sql-ab-experiment-summary',
    title: 'A/B Variant Conversion & Lift',
    difficulty: 'Hard',
    role: 'DS Core',
    sourceStyle: 'Original',
    tags: ['A/B Testing', 'CTE', 'Percentage'],
    prompt: 'Using `assignments` (ignore any user assigned to **both** variants — contaminated exposure!) and `conversions`, return a single row with `control_rate`, `treat_rate`, and `rel_lift_pct` (`100 * (treat_rate - control_rate) / control_rate`), each rounded to **2 decimals**. Rates should be percentages (`0–100`).',
    schemaSql: `
      CREATE TABLE assignments (
        user_id INTEGER,
        variant TEXT
      );
      CREATE TABLE conversions (
        user_id INTEGER
      );
    `,
    seedSql: `
      INSERT INTO assignments VALUES
      (1, 'control'), (2, 'control'), (3, 'control'), (4, 'control'), (5, 'control'),
      (6, 'treat'), (7, 'treat'), (8, 'treat'), (9, 'treat'), (10, 'treat'),
      (11, 'control'), (11, 'treat');
      INSERT INTO conversions VALUES
      (1), (6), (7), (11);
    `,
    hiddenSeedSql: `
      INSERT INTO assignments VALUES
      (1, 'control'), (2, 'control'), (3, 'control'), (4, 'control'),
      (5, 'treat'), (6, 'treat'), (7, 'treat'), (8, 'treat'),
      (9, 'control'), (9, 'treat');
      INSERT INTO conversions VALUES
      (1), (2), (5), (6), (7), (9);
    `,
    tables: [
      { name: 'assignments', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'variant', type: 'TEXT' }] },
      { name: 'conversions', columns: [{ name: 'user_id', type: 'INTEGER' }] },
    ],
    orderSensitive: false,
    starterSql: `-- Return: control_rate, treat_rate, rel_lift_pct\nWITH clean AS (\n  SELECT user_id, MIN(variant) AS variant\n  FROM assignments\n  GROUP BY user_id\n  HAVING COUNT(DISTINCT variant) = 1\n)\nSELECT \nFROM clean\n`,
    solutionSql: `
WITH clean AS (
  SELECT user_id, MIN(variant) AS variant
  FROM assignments
  GROUP BY user_id
  HAVING COUNT(DISTINCT variant) = 1
),
conv AS (
  SELECT DISTINCT user_id FROM conversions
),
rates AS (
  SELECT
    100.0 * SUM(CASE WHEN cl.variant = 'control' AND cv.user_id IS NOT NULL THEN 1 ELSE 0 END)
      / SUM(CASE WHEN cl.variant = 'control' THEN 1 ELSE 0 END) AS ctrl,
    100.0 * SUM(CASE WHEN cl.variant = 'treat' AND cv.user_id IS NOT NULL THEN 1 ELSE 0 END)
      / SUM(CASE WHEN cl.variant = 'treat' THEN 1 ELSE 0 END) AS trt
  FROM clean cl
  LEFT JOIN conv cv ON cv.user_id = cl.user_id
)
SELECT
  ROUND(ctrl, 2) AS control_rate,
  ROUND(trt, 2) AS treat_rate,
  ROUND(100.0 * (trt - ctrl) / ctrl, 2) AS rel_lift_pct
FROM rates;
    `.trim(),
    hint: 'Filter to clean users with `HAVING COUNT(DISTINCT variant) = 1` and deduplicate `conversions` before left-joining.',
    explanation: 'Contaminated users exposed to both variants bias treatment estimates, and duplicate conversion rows would inflate conversion rates.',
  },
  {
    id: 'sql-sessionization-30m',
    title: 'Clickstream Sessionization (30-Min Gap)',
    difficulty: 'Hard',
    role: 'DS Core',
    sourceStyle: 'Original',
    tags: ['LAG', 'SUM OVER', 'Sessionization'],
    prompt: 'Group each user’s clicks into sessions: a **new session** starts if it is the user’s first click or if more than **30 minutes** have elapsed since their previous click. Return `user_id`, `session_num` (starting at 1 per user), and `clicks`, ordered by `user_id`, `session_num`.',
    schemaSql: `
      CREATE TABLE clicks (
        click_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        click_ts TEXT
      );
    `,
    seedSql: `
      INSERT INTO clicks VALUES
      (1, 1, '2026-08-01 10:00:00'),
      (2, 1, '2026-08-01 10:12:00'),
      (3, 1, '2026-08-01 10:42:00'),
      (4, 1, '2026-08-01 11:30:00'),
      (5, 2, '2026-08-01 09:00:00'),
      (6, 2, '2026-08-01 09:31:00');
    `,
    hiddenSeedSql: `
      INSERT INTO clicks VALUES
      (1, 9, '2026-09-01 08:00:00'),
      (2, 9, '2026-09-01 08:30:00'),
      (3, 9, '2026-09-01 09:05:00'),
      (4, 9, '2026-09-01 09:10:00');
    `,
    tables: [{ name: 'clicks', columns: [{ name: 'click_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'click_ts', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, session_num, clicks\nWITH flagged AS (\n  SELECT user_id, click_ts,\n    LAG(click_ts) OVER (PARTITION BY user_id ORDER BY click_ts, click_id) AS prev_ts\n  FROM clicks\n)\nSELECT \nFROM flagged\n`,
    solutionSql: `
WITH flagged AS (
  SELECT
    user_id,
    click_ts,
    click_id,
    CASE
      WHEN LAG(click_ts) OVER (PARTITION BY user_id ORDER BY click_ts, click_id) IS NULL THEN 1
      WHEN (julianday(click_ts) - julianday(LAG(click_ts) OVER (PARTITION BY user_id ORDER BY click_ts, click_id))) * 1440.0 > 30 THEN 1
      ELSE 0
    END AS is_new
  FROM clicks
),
numbered AS (
  SELECT
    user_id,
    SUM(is_new) OVER (PARTITION BY user_id ORDER BY click_ts, click_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_num
  FROM flagged
)
SELECT user_id, session_num, COUNT(*) AS clicks
FROM numbered
GROUP BY user_id, session_num
ORDER BY user_id, session_num;
    `.trim(),
    hint: 'Flag each event with `is_new = 1` when `prev_ts IS NULL` or gap `> 30` min, then take the cumulative `SUM(is_new)` to assign `session_num`.',
    explanation: 'Watch the boundary condition: *more than* 30 minutes (`> 30`), so an exact 30-minute gap stays in the same session!',
  },
  {
    id: 'sql-mutual-follows',
    title: 'Mutual Follows Count',
    difficulty: 'Hard',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Self-Join', 'Graph'],
    prompt: 'In `follows(follower_id, followee_id)`, two users are **mutuals** if `A` follows `B` AND `B` follows `A`. Return each `user_id` who has at least 1 mutual follow along with their `mutual_count`, ordered by `user_id` ascending.',
    schemaSql: `
      CREATE TABLE follows (
        follower_id INTEGER,
        followee_id INTEGER
      );
    `,
    seedSql: `
      INSERT INTO follows VALUES
      (1, 2), (2, 1),
      (1, 3), (3, 1),
      (1, 4),
      (2, 3),
      (4, 2);
    `,
    hiddenSeedSql: `
      INSERT INTO follows VALUES
      (10, 20), (20, 10),
      (20, 30), (30, 20),
      (30, 10);
    `,
    tables: [{ name: 'follows', columns: [{ name: 'follower_id', type: 'INTEGER' }, { name: 'followee_id', type: 'INTEGER' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, mutual_count\nSELECT f1.follower_id AS user_id\nFROM follows f1\n`,
    solutionSql: `
SELECT
  f1.follower_id AS user_id,
  COUNT(DISTINCT f1.followee_id) AS mutual_count
FROM follows f1
JOIN follows f2
  ON f1.follower_id = f2.followee_id
 AND f1.followee_id = f2.follower_id
WHERE f1.follower_id <> f1.followee_id
GROUP BY f1.follower_id
ORDER BY user_id;
    `.trim(),
    hint: 'Self-join `follows f1` to `follows f2` reversing `(follower_id, followee_id)`.',
    explanation: 'Excluding self-follows (`<>`) and counting `DISTINCT followee_id` prevents double-counting if duplicate follow rows exist.',
  },
  {
    id: 'sql-peak-concurrent-users',
    title: 'Peak Concurrent Active Users',
    difficulty: 'Hard',
    role: 'DS Core',
    sourceStyle: 'Original',
    tags: ['Sweep Line', 'UNION ALL', 'SUM OVER'],
    prompt: 'Each row in `sessions` is an active interval `[start_min, end_min)` (so a session ending at `10` does **not** overlap one starting at `10`). Return the single maximum number of users active simultaneously as `peak_concurrent`.',
    schemaSql: `
      CREATE TABLE sessions (
        session_id INTEGER PRIMARY KEY,
        start_min INTEGER,
        end_min INTEGER
      );
    `,
    seedSql: `
      INSERT INTO sessions VALUES
      (1, 0, 10),
      (2, 5, 15),
      (3, 8, 12),
      (4, 10, 20),
      (5, 12, 18);
    `,
    hiddenSeedSql: `
      INSERT INTO sessions VALUES
      (1, 0, 5),
      (2, 5, 10),
      (3, 10, 15);
    `,
    tables: [{ name: 'sessions', columns: [{ name: 'session_id', type: 'INTEGER' }, { name: 'start_min', type: 'INTEGER' }, { name: 'end_min', type: 'INTEGER' }] }],
    orderSensitive: false,
    starterSql: `-- Return: peak_concurrent\nWITH events AS (\n  SELECT start_min AS ts, 1 AS delta FROM sessions\n  UNION ALL\n  SELECT end_min AS ts, -1 AS delta FROM sessions\n)\nSELECT \nFROM events\n`,
    solutionSql: `
WITH events AS (
  SELECT start_min AS ts, 1 AS delta FROM sessions
  UNION ALL
  SELECT end_min AS ts, -1 AS delta FROM sessions
),
running AS (
  SELECT
    SUM(delta) OVER (ORDER BY ts, delta ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS active
  FROM events
)
SELECT MAX(active) AS peak_concurrent
FROM running;
    `.trim(),
    hint: 'Turn each interval into `+1` at `start_min` and `-1` at `end_min`, sort by `ts, delta` so departures (`-1`) process before arrivals (`+1`) at ties, and take `MAX` of the running sum.',
    explanation: 'The sweep-line `UNION ALL` + running sum solves concurrency in $O(n \\log n)$ without an expensive quadratic self-join.',
  },
];
