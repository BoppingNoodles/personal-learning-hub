import type { SqlProblem } from '../../types/hub';

export const SQL_MED_HARD_PROBLEMS: SqlProblem[] = [
  // ================= MEDIUM (6) =================
  {
    id: 'sql-dept-top-earner',
    title: 'Highest Paid Per Department',
    difficulty: 'Medium',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['DENSE_RANK', 'Window function'],
    prompt: 'Return `department, name, salary` for the **highest-paid employee(s)** in each department (include all ties!). Order by `department, name`.',
    schemaSql: `
      CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
    `,
    seedSql: `
      INSERT INTO employees VALUES
      (1, 'Alice', 'DS', 160000), (2, 'Bob', 'DS', 160000), (3, 'Chen', 'DS', 130000),
      (4, 'Dana', 'Eng', 180000), (5, 'Eli', 'Eng', 150000), (6, 'Fay', 'PM', 145000);
    `,
    hiddenSeedSql: `
      INSERT INTO employees VALUES
      (1, 'Gus', 'Ops', 90000), (2, 'Hana', 'Ops', 95000), (3, 'Ivy', 'Ops', 95000);
    `,
    tables: [{ name: 'employees', columns: [{ name: 'emp_id', type: 'INTEGER' }, { name: 'name', type: 'TEXT' }, { name: 'department', type: 'TEXT' }, { name: 'salary', type: 'INTEGER' }] }],
    orderSensitive: true,
    starterSql: `-- Return: department, name, salary\nWITH ranked AS (\n  SELECT department, name, salary,\n         \n  FROM employees\n)\nSELECT department, name, salary\nFROM ranked\n`,
    solutionSql: `
WITH ranked AS (
  SELECT
    department,
    name,
    salary,
    DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT department, name, salary
FROM ranked
WHERE rnk = 1
ORDER BY department, name;
    `.trim(),
    hint: 'Use `DENSE_RANK()` (or `RANK()`) partitioned by `department` — NOT `ROW_NUMBER()`, which would drop ties!',
    explanation: '`ROW_NUMBER()` arbitrarily breaks ties, dropping Bob in DS. `RANK()`/`DENSE_RANK()` keep every tied employee at rank 1.',
  },
  {
    id: 'sql-third-transaction',
    title: 'Third Transaction Per User',
    difficulty: 'Medium',
    role: 'Shared',
    sourceStyle: 'DataLemur style',
    tags: ['ROW_NUMBER', 'CTE'],
    prompt: 'For every user who made at least 3 transactions, return their **3rd chronological transaction**: `user_id, amount, tx_date`. Order by `user_id`.',
    schemaSql: `
      CREATE TABLE transactions (tx_id INTEGER PRIMARY KEY, user_id INTEGER, amount REAL, tx_date TEXT);
    `,
    seedSql: `
      INSERT INTO transactions VALUES
      (1, 10, 12.0, '2026-01-01'), (2, 10, 25.0, '2026-01-05'), (3, 10, 99.0, '2026-01-09'), (4, 10, 14.0, '2026-01-20'),
      (5, 20, 40.0, '2026-02-01'), (6, 20, 50.0, '2026-02-02'),
      (7, 30, 8.0, '2026-03-01'), (8, 30, 11.0, '2026-03-02'), (9, 30, 33.5, '2026-03-05');
    `,
    hiddenSeedSql: `
      INSERT INTO transactions VALUES
      (1, 7, 10.0, '2026-01-10'), (2, 7, 20.0, '2026-01-01'), (3, 7, 30.0, '2026-01-05'), (4, 7, 40.0, '2026-01-20');
    `,
    tables: [{ name: 'transactions', columns: [{ name: 'tx_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'amount', type: 'REAL' }, { name: 'tx_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, amount, tx_date\nWITH numbered AS (\n  \n)\nSELECT user_id, amount, tx_date\nFROM numbered\nWHERE rn = 3\nORDER BY user_id;\n`,
    solutionSql: `
WITH numbered AS (
  SELECT
    user_id,
    amount,
    tx_date,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY tx_date, tx_id) AS rn
  FROM transactions
)
SELECT user_id, amount, tx_date
FROM numbered
WHERE rn = 3
ORDER BY user_id;
    `.trim(),
    hint: 'Order by `tx_date, tx_id` inside `ROW_NUMBER()` so unsorted rows (like the hidden test!) still rank chronologically.',
    explanation: 'Always add a deterministic tie-breaker (`tx_id`) after the timestamp column. Users with fewer than 3 transactions simply never hit `rn = 3`.',
  },
  {
    id: 'sql-rolling-revenue',
    title: '3-Row Rolling Revenue',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['Window frame', 'ROWS BETWEEN'],
    prompt: 'Given one row per day in `daily_sales`, return `sale_date, revenue, rolling_3d` where `rolling_3d` is the sum of revenue for the **current row plus the 2 preceding rows** (ordered by `sale_date`). Order by `sale_date`.',
    schemaSql: `
      CREATE TABLE daily_sales (sale_date TEXT PRIMARY KEY, revenue REAL);
    `,
    seedSql: `
      INSERT INTO daily_sales VALUES
      ('2026-07-01', 100), ('2026-07-02', 200), ('2026-07-03', 150), ('2026-07-04', 300), ('2026-07-05', 250);
    `,
    hiddenSeedSql: `
      INSERT INTO daily_sales VALUES
      ('2026-08-01', 50), ('2026-08-02', 50), ('2026-08-03', 100), ('2026-08-04', 400);
    `,
    tables: [{ name: 'daily_sales', columns: [{ name: 'sale_date', type: 'TEXT' }, { name: 'revenue', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: sale_date, revenue, rolling_3d\nSELECT sale_date, revenue,\n       \nFROM daily_sales\nORDER BY sale_date;\n`,
    solutionSql: `
SELECT
  sale_date,
  revenue,
  SUM(revenue) OVER (
    ORDER BY sale_date
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ) AS rolling_3d
FROM daily_sales
ORDER BY sale_date;
    `.trim(),
    hint: 'Use `SUM(revenue) OVER (ORDER BY sale_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`.',
    explanation: 'Window frames (`ROWS BETWEEN ...`) give exact rolling sums without shrinking row counts — day 1 sums 1 row, day 2 sums 2 rows, and day 3+ sums 3 rows.',
  },
  {
    id: 'sql-day1-retention',
    title: 'Day-1 Retention Rate',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Self-join', 'Date math', 'Retention'],
    prompt: 'A user is **Day-1 retained** if they have an event on `DATE(signup_date, \'+1 day\')`. Return a single row/column `d1_retention` rounded to 2 decimal places across all users in `users`.',
    schemaSql: `
      CREATE TABLE users (user_id INTEGER PRIMARY KEY, signup_date TEXT);
      CREATE TABLE events (user_id INTEGER, event_date TEXT);
    `,
    seedSql: `
      INSERT INTO users VALUES (1, '2026-01-01'), (2, '2026-01-01'), (3, '2026-01-02'), (4, '2026-01-03');
      INSERT INTO events VALUES (1, '2026-01-01'), (1, '2026-01-02'), (1, '2026-01-02'), (2, '2026-01-04'), (3, '2026-01-03');
    `,
    hiddenSeedSql: `
      INSERT INTO users VALUES (1, '2026-05-10'), (2, '2026-05-10'), (3, '2026-05-10');
      INSERT INTO events VALUES (1, '2026-05-11'), (1, '2026-05-11'), (2, '2026-05-12');
    `,
    tables: [
      { name: 'users', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'signup_date', type: 'TEXT' }] },
      { name: 'events', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'event_date', type: 'TEXT' }] },
    ],
    orderSensitive: false,
    starterSql: `-- Notice user 1 logged TWO events on day 1 — avoid double-counting!\n-- Return: d1_retention\nSELECT \nFROM users u\n`,
    solutionSql: `
SELECT
  ROUND(1.0 * COUNT(DISTINCT e.user_id) / COUNT(DISTINCT u.user_id), 2) AS d1_retention
FROM users u
LEFT JOIN events e
  ON u.user_id = e.user_id
  AND e.event_date = DATE(u.signup_date, '+1 day');
    `.trim(),
    hint: 'Use `COUNT(DISTINCT e.user_id)` divided by `COUNT(DISTINCT u.user_id)` so duplicate events on Day 1 never inflate retention above 1.0!',
    explanation: 'Duplicate event rows are the classic trap in retention interviews. Always deduplicate (`COUNT(DISTINCT ...)` or `DISTINCT` CTE) before computing rates.',
  },
  {
    id: 'sql-consecutive-logins',
    title: '3+ Consecutive Login Days',
    difficulty: 'Medium',
    role: 'DS Core',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Gaps & Islands', 'DATE'],
    prompt: 'Return distinct `user_id`s who logged in on **at least 3 consecutive calendar days** (deduplicating multiple logins on the same day). Order by `user_id`.',
    schemaSql: `
      CREATE TABLE logins (user_id INTEGER, login_date TEXT);
    `,
    seedSql: `
      INSERT INTO logins VALUES
      (1, '2026-04-01'), (1, '2026-04-01'), (1, '2026-04-02'), (1, '2026-04-03'),
      (2, '2026-04-01'), (2, '2026-04-02'), (2, '2026-04-04'),
      (3, '2026-04-10'), (3, '2026-04-10'), (3, '2026-04-10');
    `,
    hiddenSeedSql: `
      INSERT INTO logins VALUES
      (9, '2026-05-01'), (9, '2026-05-02'), (9, '2026-05-03'), (9, '2026-05-04'),
      (8, '2026-05-01'), (8, '2026-05-03'), (8, '2026-05-05');
    `,
    tables: [{ name: 'logins', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'login_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Deduplicate (user_id, login_date) first, then use gaps & islands!\n-- Return: user_id\nWITH dedup AS (\n  SELECT DISTINCT user_id, login_date FROM logins\n)\n`,
    solutionSql: `
WITH dedup AS (
  SELECT DISTINCT user_id, login_date FROM logins
),
islands AS (
  SELECT
    user_id,
    JULIANDAY(login_date) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM dedup
)
SELECT DISTINCT user_id
FROM islands
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY user_id;
    `.trim(),
    hint: 'Subtract `ROW_NUMBER()` from `JULIANDAY(login_date)` — consecutive dates share the exact same constant difference `grp`!',
    explanation: 'Gaps-and-islands (`date - row_number`) handles arbitrary streak lengths (3, 7, 30 days) effortlessly without messy multi-self-joins. Deduplicating first avoids user 3 faking a 3-day streak on one day!',
  },
  {
    id: 'sql-mom-growth',
    title: 'Month-over-Month Revenue Growth %',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'DataLemur style',
    tags: ['LAG', 'STRFTIME', 'Growth'],
    prompt: 'Aggregate `orders` by month (`YYYY-MM` as `month`), then compute `revenue` and month-over-month percent growth `mom_pct` rounded to 1 decimal (e.g., `25.0` for +25%). Return `NULL` for the first month. Order by `month`.',
    schemaSql: `
      CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, amount REAL);
    `,
    seedSql: `
      INSERT INTO orders VALUES
      (1, '2026-01-05', 100), (2, '2026-01-19', 100),
      (3, '2026-02-03', 250),
      (4, '2026-03-11', 200);
    `,
    hiddenSeedSql: `
      INSERT INTO orders VALUES (1, '2026-04-02', 400), (2, '2026-05-15', 500);
    `,
    tables: [{ name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'order_date', type: 'TEXT' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: month, revenue, mom_pct\nWITH monthly AS (\n  SELECT STRFTIME('%Y-%m', order_date) AS month, SUM(amount) AS revenue\n  FROM orders\n  GROUP BY month\n)\n`,
    solutionSql: `
WITH monthly AS (
  SELECT STRFTIME('%Y-%m', order_date) AS month, SUM(amount) AS revenue
  FROM orders
  GROUP BY month
)
SELECT
  month,
  revenue,
  ROUND(
    100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
    / NULLIF(LAG(revenue) OVER (ORDER BY month), 0),
    1
  ) AS mom_pct
FROM monthly
ORDER BY month;
    `.trim(),
    hint: 'Use `LAG(revenue) OVER (ORDER BY month)` and wrap the denominator in `NULLIF(..., 0)` for safe division.',
    explanation: 'MoM / YoY growth queries show up in almost every DA screen. `NULLIF(prev, 0)` prevents divide-by-zero errors if a prior month had `$0` revenue.',
  },

  // ================= HARD (4) =================
  {
    id: 'sql-median-order',
    title: 'Median Order Amount',
    difficulty: 'Hard',
    role: 'DS Core',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Median', 'Window function'],
    prompt: 'SQLite has no built-in `MEDIAN()`. Compute the exact median `amount` from `orders` as a single column `median_amount` (average the two middle rows if `COUNT(*)` is even!).',
    schemaSql: `
      CREATE TABLE orders (order_id INTEGER PRIMARY KEY, amount REAL);
    `,
    seedSql: `
      INSERT INTO orders VALUES (1, 10), (2, 50), (3, 20), (4, 100);
    `,
    hiddenSeedSql: `
      INSERT INTO orders VALUES (1, 15), (2, 5), (3, 90), (4, 30), (5, 40);
    `,
    tables: [{ name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: false,
    starterSql: `-- Must work for BOTH even and odd row counts!\n-- Return: median_amount\nWITH ordered AS (\n  \n)\n`,
    solutionSql: `
WITH ordered AS (
  SELECT
    amount,
    ROW_NUMBER() OVER (ORDER BY amount, order_id) AS rn,
    COUNT(*) OVER () AS n
  FROM orders
)
SELECT AVG(amount) AS median_amount
FROM ordered
WHERE rn IN ((n + 1) / 2, (n + 2) / 2);
    `.trim(),
    hint: 'With integer division in SQLite: for `n=4`, `(n+1)/2 = 2` and `(n+2)/2 = 3`. For `n=5`, both equal `3`!',
    explanation: 'That `(n + 1) / 2, (n + 2) / 2` trick works seamlessly for BOTH odd and even row counts — interviewers love seeing how cleanly it avoids branching!',
  },
  {
    id: 'sql-top3-salaries',
    title: 'Department Top 3 Unique Salaries',
    difficulty: 'Hard',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['DENSE_RANK', 'Ties'],
    prompt: 'Find every employee earning one of the **top 3 unique salaries** in their department. Return `department, name, salary` ordered by `department, salary DESC, name`.',
    schemaSql: `
      CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
    `,
    seedSql: `
      INSERT INTO employees VALUES
      (1, 'Joe', 'IT', 85000), (2, 'Henry', 'Sales', 80000), (3, 'Sam', 'Sales', 60000),
      (4, 'Max', 'IT', 90000), (5, 'Janet', 'IT', 69000), (6, 'Randy', 'IT', 85000), (7, 'Will', 'IT', 70000);
    `,
    hiddenSeedSql: `
      INSERT INTO employees VALUES
      (1, 'A', 'Eng', 100), (2, 'B', 'Eng', 100), (3, 'C', 'Eng', 90), (4, 'D', 'Eng', 80), (5, 'E', 'Eng', 70);
    `,
    tables: [{ name: 'employees', columns: [{ name: 'emp_id', type: 'INTEGER' }, { name: 'name', type: 'TEXT' }, { name: 'department', type: 'TEXT' }, { name: 'salary', type: 'INTEGER' }] }],
    orderSensitive: true,
    starterSql: `-- Return: department, name, salary\nWITH ranked AS (\n  \n)\n`,
    solutionSql: `
WITH ranked AS (
  SELECT
    department,
    name,
    salary,
    DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dr
  FROM employees
)
SELECT department, name, salary
FROM ranked
WHERE dr <= 3
ORDER BY department, salary DESC, name;
    `.trim(),
    hint: 'Compare `RANK()` vs `DENSE_RANK()` when two people tie at 85k — `RANK()` skips rank 3 and jumps to 4!',
    explanation: 'Only `DENSE_RANK()` counts *unique* salary tiers without gaps (1, 2, 2, 3 instead of 1, 2, 2, 4). This is one of the single most-asked SQL interview problems ever.',
  },
  {
    id: 'sql-first-last-touch',
    title: 'First & Last Touch Attribution',
    difficulty: 'Hard',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['ROW_NUMBER', 'Attribution'],
    prompt: 'Given marketing `touches(touch_id, user_id, channel, touched_at)` for converting users, return `user_id, first_channel, last_channel` ordered by `user_id`.',
    schemaSql: `
      CREATE TABLE touches (touch_id INTEGER PRIMARY KEY, user_id INTEGER, channel TEXT, touched_at TEXT);
    `,
    seedSql: `
      INSERT INTO touches VALUES
      (1, 1, 'seo', '2026-01-01 10:00'), (2, 1, 'email', '2026-01-03 12:00'), (3, 1, 'paid_search', '2026-01-05 09:00'),
      (4, 2, 'social', '2026-02-01 08:00');
    `,
    hiddenSeedSql: `
      INSERT INTO touches VALUES
      (10, 5, 'referral', '2026-03-02 09:00'), (11, 5, 'seo', '2026-03-01 09:00');
    `,
    tables: [{ name: 'touches', columns: [{ name: 'touch_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'channel', type: 'TEXT' }, { name: 'touched_at', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, first_channel, last_channel\nWITH ranked AS (\n  \n)\n`,
    solutionSql: `
WITH ranked AS (
  SELECT
    user_id,
    channel,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY touched_at ASC, touch_id ASC) AS rn_first,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY touched_at DESC, touch_id DESC) AS rn_last
  FROM touches
)
SELECT
  user_id,
  MAX(CASE WHEN rn_first = 1 THEN channel END) AS first_channel,
  MAX(CASE WHEN rn_last = 1 THEN channel END) AS last_channel
FROM ranked
GROUP BY user_id
ORDER BY user_id;
    `.trim(),
    hint: 'Rank ascending AND descending per user, then collapse to one row with `MAX(CASE WHEN rn_first = 1 THEN channel END)`.',
    explanation: 'Dual `ROW_NUMBER()` avoids the infamous `LAST_VALUE` default frame trap (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`), which silently returns the current row instead of the final row!',
  },
  {
    id: 'sql-overlapping-subs',
    title: 'Overlapping Active Subscriptions',
    difficulty: 'Hard',
    role: 'DS Core',
    sourceStyle: 'DataLemur style',
    tags: ['Self-join', 'Intervals'],
    prompt: 'A user may only have one active subscription at a time. Return distinct `user_id`s who have **two different subscriptions whose date ranges overlap** (inclusive endpoints: `[start_a, end_a]` overlaps `[start_b, end_b]` iff `start_a <= end_b AND start_b <= end_a`). Order by `user_id`.',
    schemaSql: `
      CREATE TABLE subscriptions (sub_id INTEGER PRIMARY KEY, user_id INTEGER, start_date TEXT, end_date TEXT);
    `,
    seedSql: `
      INSERT INTO subscriptions VALUES
      (1, 10, '2026-01-01', '2026-02-01'), (2, 10, '2026-01-20', '2026-03-01'),
      (3, 20, '2026-01-01', '2026-01-31'), (4, 20, '2026-02-01', '2026-02-28'),
      (5, 30, '2026-05-01', '2026-05-10'), (6, 30, '2026-05-10', '2026-05-20');
    `,
    hiddenSeedSql: `
      INSERT INTO subscriptions VALUES
      (1, 1, '2026-01-01', '2026-01-10'), (2, 1, '2026-01-11', '2026-01-20'),
      (3, 2, '2026-02-01', '2026-04-01'), (4, 2, '2026-03-01', '2026-03-15');
    `,
    tables: [{ name: 'subscriptions', columns: [{ name: 'sub_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'start_date', type: 'TEXT' }, { name: 'end_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id\nSELECT DISTINCT a.user_id\nFROM subscriptions a\nJOIN subscriptions b\n`,
    solutionSql: `
SELECT DISTINCT a.user_id
FROM subscriptions a
JOIN subscriptions b
  ON a.user_id = b.user_id
  AND a.sub_id < b.sub_id
  AND a.start_date <= b.end_date
  AND b.start_date <= a.end_date
ORDER BY a.user_id;
    `.trim(),
    hint: 'Join `subscriptions` to itself with `a.sub_id < b.sub_id` (prevents self-matches and duplicate pairs!) plus the exact overlap condition.',
    explanation: 'Interval overlap (`a.start <= b.end AND b.start <= a.end`) is cleaner and catches containment (hidden test user 2) that naive endpoint checks miss.',
  },
];
