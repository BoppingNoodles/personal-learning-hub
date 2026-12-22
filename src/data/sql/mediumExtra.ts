import type { SqlProblem } from '../../types/hub';

export const SQL_MEDIUM_EXTRA: SqlProblem[] = [
  {
    id: 'sql-second-order-date',
    title: 'Users’ Second Purchase Date',
    difficulty: 'Medium',
    role: 'Shared',
    sourceStyle: 'DataLemur style',
    tags: ['ROW_NUMBER', 'CTE'],
    prompt: 'For each `user_id` with **at least 2** orders, return their `user_id` and the `order_date` of their **2nd chronological order** as `second_order_date`. Tie-break same-day orders by `order_id` ascending. Order output by `user_id` ascending.',
    schemaSql: `
      CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        order_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO orders VALUES
      (1, 10, '2026-01-01'),
      (2, 10, '2026-01-10'),
      (3, 10, '2026-02-05'),
      (4, 11, '2026-03-01'),
      (5, 12, '2026-02-01'),
      (6, 12, '2026-02-01');
    `,
    hiddenSeedSql: `
      INSERT INTO orders VALUES
      (1, 5, '2026-05-05'),
      (2, 5, '2026-05-01'),
      (3, 5, '2026-05-03'),
      (4, 6, '2026-01-01');
    `,
    tables: [{ name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'order_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, second_order_date\nWITH ranked AS (\n  SELECT user_id, order_date,\n    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id) AS rn\n  FROM orders\n)\nSELECT \nFROM ranked\n`,
    solutionSql: `
WITH ranked AS (
  SELECT
    user_id,
    order_date,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id) AS rn
  FROM orders
)
SELECT user_id, order_date AS second_order_date
FROM ranked
WHERE rn = 2
ORDER BY user_id;
    `.trim(),
    hint: 'Rank each user’s orders with `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id)` and filter `WHERE rn = 2`.',
    explanation: 'Users with only 1 order never get `rn = 2`, so they are automatically excluded without an extra `HAVING` check.',
  },
  {
    id: 'sql-view-to-purchase-funnel',
    title: 'View-to-Purchase Conversion Funnel',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'DataLemur style',
    tags: ['CTE', 'Funnel', 'ROUND'],
    prompt: 'Using `events` (`event_type` is `view`, `cart`, or `purchase`), compute a single-row summary with `viewers`, `carters`, `buyers` (distinct users), and `view_to_buy_pct` = `100 * buyers / viewers` rounded to 2 decimals. Count only buyers who **also viewed** a product.',
    schemaSql: `
      CREATE TABLE events (
        event_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        event_type TEXT
      );
    `,
    seedSql: `
      INSERT INTO events VALUES
      (1, 1, 'view'), (2, 1, 'cart'), (3, 1, 'purchase'),
      (4, 2, 'view'), (5, 2, 'cart'),
      (6, 3, 'view'),
      (7, 4, 'view'), (8, 4, 'purchase'),
      (9, 5, 'purchase');
    `,
    hiddenSeedSql: `
      INSERT INTO events VALUES
      (1, 10, 'view'), (2, 10, 'cart'), (3, 10, 'purchase'),
      (4, 11, 'view'), (5, 12, 'purchase');
    `,
    tables: [{ name: 'events', columns: [{ name: 'event_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'event_type', type: 'TEXT' }] }],
    orderSensitive: false,
    starterSql: `-- Return: viewers, carters, buyers, view_to_buy_pct\nWITH per_user AS (\n  SELECT user_id,\n    MAX(CASE WHEN event_type = 'view' THEN 1 ELSE 0 END) AS did_view,\n    MAX(CASE WHEN event_type = 'cart' THEN 1 ELSE 0 END) AS did_cart,\n    MAX(CASE WHEN event_type = 'purchase' THEN 1 ELSE 0 END) AS did_buy\n  FROM events\n  GROUP BY user_id\n)\nSELECT \nFROM per_user\n`,
    solutionSql: `
WITH per_user AS (
  SELECT
    user_id,
    MAX(CASE WHEN event_type = 'view' THEN 1 ELSE 0 END) AS did_view,
    MAX(CASE WHEN event_type = 'cart' THEN 1 ELSE 0 END) AS did_cart,
    MAX(CASE WHEN event_type = 'purchase' THEN 1 ELSE 0 END) AS did_buy
  FROM events
  GROUP BY user_id
)
SELECT
  SUM(did_view) AS viewers,
  SUM(CASE WHEN did_view = 1 AND did_cart = 1 THEN 1 ELSE 0 END) AS carters,
  SUM(CASE WHEN did_view = 1 AND did_buy = 1 THEN 1 ELSE 0 END) AS buyers,
  ROUND(100.0 * SUM(CASE WHEN did_view = 1 AND did_buy = 1 THEN 1 ELSE 0 END) / SUM(did_view), 2) AS view_to_buy_pct
FROM per_user;
    `.trim(),
    hint: 'Pivot each user’s event flags inside a CTE, then ensure `carters` and `buyers` require `did_view = 1`.',
    explanation: 'User 5 bought without a `view` event (direct checkout / logging gap). Restricting to `did_view = 1` prevents conversion rates over 100%.',
  },
  {
    id: 'sql-running-total-users',
    title: 'Cumulative Signups by Day',
    difficulty: 'Medium',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Window', 'SUM OVER'],
    prompt: 'Using `signups`, compute daily `new_users` and running `cumulative_users` for every `signup_date` that appears in the table. Order by `signup_date` ascending.',
    schemaSql: `
      CREATE TABLE signups (
        user_id INTEGER PRIMARY KEY,
        signup_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO signups VALUES
      (1, '2026-01-01'),
      (2, '2026-01-01'),
      (3, '2026-01-02'),
      (4, '2026-01-04'),
      (5, '2026-01-04'),
      (6, '2026-01-04');
    `,
    hiddenSeedSql: `
      INSERT INTO signups VALUES
      (10, '2026-02-01'),
      (11, '2026-02-03'),
      (12, '2026-02-03');
    `,
    tables: [{ name: 'signups', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'signup_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: signup_date, new_users, cumulative_users\nWITH daily AS (\n  SELECT signup_date, COUNT(*) AS new_users\n  FROM signups\n  GROUP BY signup_date\n)\nSELECT \nFROM daily\n`,
    solutionSql: `
WITH daily AS (
  SELECT signup_date, COUNT(*) AS new_users
  FROM signups
  GROUP BY signup_date
)
SELECT
  signup_date,
  new_users,
  SUM(new_users) OVER (ORDER BY signup_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumulative_users
FROM daily
ORDER BY signup_date;
    `.trim(),
    hint: 'Aggregate to one row per day first, then apply `SUM(new_users) OVER (ORDER BY signup_date)`.',
    explanation: 'Aggregating before windowing avoids duplicate daily rows and cleanly tracks cumulative growth.',
  },
  {
    id: 'sql-signup-to-order-days',
    title: 'Average Days to First Order',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['JOIN', 'MIN', 'Dates'],
    prompt: 'For users who placed **at least 1 order** on or after their `signup_date`, compute the average number of days between `signup_date` and their **first order date** as `avg_days`, rounded to **2 decimal places**. *(Use `julianday(a) - julianday(b)` in SQLite.)*',
    schemaSql: `
      CREATE TABLE users (
        user_id INTEGER PRIMARY KEY,
        signup_date TEXT
      );
      CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        order_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO users VALUES
      (1, '2026-01-01'),
      (2, '2026-01-05'),
      (3, '2026-01-10'),
      (4, '2026-01-12');
      INSERT INTO orders VALUES
      (1, 1, '2026-01-03'),
      (2, 1, '2026-01-10'),
      (3, 2, '2026-01-05'),
      (4, 3, '2026-01-17');
    `,
    hiddenSeedSql: `
      INSERT INTO users VALUES
      (10, '2026-03-01'),
      (11, '2026-03-01');
      INSERT INTO orders VALUES
      (1, 10, '2026-03-06'),
      (2, 11, '2026-03-03');
    `,
    tables: [
      { name: 'users', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'signup_date', type: 'TEXT' }] },
      { name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'order_date', type: 'TEXT' }] },
    ],
    orderSensitive: false,
    starterSql: `-- Return: avg_days\nWITH first_ord AS (\n  SELECT user_id, MIN(order_date) AS first_date\n  FROM orders\n  GROUP BY user_id\n)\nSELECT \nFROM first_ord\n`,
    solutionSql: `
WITH first_ord AS (
  SELECT user_id, MIN(order_date) AS first_date
  FROM orders
  GROUP BY user_id
)
SELECT ROUND(AVG(julianday(f.first_date) - julianday(u.signup_date)), 2) AS avg_days
FROM first_ord f
JOIN users u ON u.user_id = f.user_id
WHERE f.first_date >= u.signup_date;
    `.trim(),
    hint: 'Find `MIN(order_date)` per user first, join to `users`, and average `julianday(first_date) - julianday(signup_date)`.',
    explanation: 'Taking `MIN(order_date)` before joining prevents repeat orders from skewing the average toward multi-order buyers.',
  },
  {
    id: 'sql-session-gaps',
    title: 'Minutes Between Consecutive Events',
    difficulty: 'Medium',
    role: 'DS Core',
    sourceStyle: 'Original',
    tags: ['LAG', 'Window', 'Dates'],
    prompt: 'For each user event after their first event, compute the elapsed **minutes** since that user’s previous event as `gap_minutes` (rounded to 1 decimal). Return `user_id`, `event_ts`, and `gap_minutes`, ordered by `user_id`, `event_ts`.',
    schemaSql: `
      CREATE TABLE user_events (
        event_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        event_ts TEXT
      );
    `,
    seedSql: `
      INSERT INTO user_events VALUES
      (1, 1, '2026-05-01 10:00:00'),
      (2, 1, '2026-05-01 10:15:00'),
      (3, 1, '2026-05-01 11:00:00'),
      (4, 2, '2026-05-01 09:00:00'),
      (5, 2, '2026-05-01 09:02:30');
    `,
    hiddenSeedSql: `
      INSERT INTO user_events VALUES
      (1, 7, '2026-06-01 08:00:00'),
      (2, 7, '2026-06-01 08:40:00'),
      (3, 8, '2026-06-01 12:00:00');
    `,
    tables: [{ name: 'user_events', columns: [{ name: 'event_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'event_ts', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, event_ts, gap_minutes\nWITH lagged AS (\n  SELECT user_id, event_ts,\n    LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts) AS prev_ts\n  FROM user_events\n)\nSELECT \nFROM lagged\n`,
    solutionSql: `
WITH lagged AS (
  SELECT
    user_id,
    event_ts,
    LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts) AS prev_ts
  FROM user_events
)
SELECT
  user_id,
  event_ts,
  ROUND((julianday(event_ts) - julianday(prev_ts)) * 1440.0, 1) AS gap_minutes
FROM lagged
WHERE prev_ts IS NOT NULL
ORDER BY user_id, event_ts;
    `.trim(),
    hint: '`julianday` returns fractional days; multiply the difference by `1440.0` (24 × 60) to convert to minutes.',
    explanation: 'Filtering `prev_ts IS NOT NULL` removes each user’s first event, and this exact calculation drives 30-minute sessionization.',
  },
  {
    id: 'sql-top-product-category',
    title: 'Top 2 Products Per Category',
    difficulty: 'Medium',
    role: 'Shared',
    sourceStyle: 'DataLemur style',
    tags: ['DENSE_RANK', 'GROUP BY', 'CTE'],
    prompt: 'Return the **top 2** highest-revenue products (including ties) in each `category`. Output `category`, `product_name`, and `total_revenue`, ordered by `category` ascending, `total_revenue` descending, `product_name` ascending.',
    schemaSql: `
      CREATE TABLE product_sales (
        sale_id INTEGER PRIMARY KEY,
        category TEXT,
        product_name TEXT,
        revenue REAL
      );
    `,
    seedSql: `
      INSERT INTO product_sales VALUES
      (1, 'Books', 'SQL Guide', 100),
      (2, 'Books', 'SQL Guide', 50),
      (3, 'Books', 'Stats 110', 150),
      (4, 'Books', 'Python Cook', 80),
      (5, 'Tech', 'Mouse', 200),
      (6, 'Tech', 'Keyboard', 300),
      (7, 'Tech', 'Cable', 40);
    `,
    hiddenSeedSql: `
      INSERT INTO product_sales VALUES
      (1, 'Home', 'Lamp', 100),
      (2, 'Home', 'Mug', 100),
      (3, 'Home', 'Rug', 120),
      (4, 'Home', 'Pen', 20);
    `,
    tables: [{ name: 'product_sales', columns: [{ name: 'sale_id', type: 'INTEGER' }, { name: 'category', type: 'TEXT' }, { name: 'product_name', type: 'TEXT' }, { name: 'revenue', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: category, product_name, total_revenue\nWITH totals AS (\n  SELECT category, product_name, SUM(revenue) AS total_revenue\n  FROM product_sales\n  GROUP BY category, product_name\n)\nSELECT \nFROM totals\n`,
    solutionSql: `
WITH totals AS (
  SELECT category, product_name, SUM(revenue) AS total_revenue
  FROM product_sales
  GROUP BY category, product_name
),
ranked AS (
  SELECT
    category,
    product_name,
    total_revenue,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY total_revenue DESC) AS rnk
  FROM totals
)
SELECT category, product_name, total_revenue
FROM ranked
WHERE rnk <= 2
ORDER BY category ASC, total_revenue DESC, product_name ASC;
    `.trim(),
    hint: 'Aggregate revenue per `(category, product_name)` first, then rank with `DENSE_RANK()`.',
    explanation: '`DENSE_RANK()` preserves ties cleanly: if two products tie for #1, the next distinct revenue gets rank `2` instead of `3`.',
  },
  {
    id: 'sql-cohort-m1-retention',
    title: 'Monthly Cohort Month-1 Retention',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['Cohort', 'CTE', 'Dates'],
    prompt: 'Define each user’s `cohort_month` as their earliest `YYYY-MM` in `logins`. For every cohort, return `cohort_month`, `cohort_size`, and `m1_retained` (count of cohort users who also logged in during the **immediately following** calendar month). Order by `cohort_month` ascending.',
    schemaSql: `
      CREATE TABLE logins (
        user_id INTEGER,
        login_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO logins VALUES
      (1, '2026-01-05'), (1, '2026-02-02'),
      (2, '2026-01-20'), (2, '2026-03-01'),
      (3, '2026-01-28'), (3, '2026-02-19'),
      (4, '2026-02-04'), (4, '2026-03-10'),
      (5, '2026-02-12');
    `,
    hiddenSeedSql: `
      INSERT INTO logins VALUES
      (10, '2026-12-01'), (10, '2027-01-02'),
      (11, '2026-12-15');
    `,
    tables: [{ name: 'logins', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'login_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: cohort_month, cohort_size, m1_retained\nWITH user_months AS (\n  SELECT DISTINCT user_id, strftime('%Y-%m', login_date) AS ym\n  FROM logins\n)\nSELECT \nFROM user_months\n`,
    solutionSql: `
WITH user_months AS (
  SELECT DISTINCT user_id, strftime('%Y-%m', login_date) AS ym
  FROM logins
),
cohorts AS (
  SELECT user_id, MIN(ym) AS cohort_month
  FROM user_months
  GROUP BY user_id
)
SELECT
  c.cohort_month,
  COUNT(*) AS cohort_size,
  COUNT(m1.user_id) AS m1_retained
FROM cohorts c
LEFT JOIN user_months m1
  ON m1.user_id = c.user_id
 AND m1.ym = strftime('%Y-%m', date(c.cohort_month || '-01', '+1 month'))
GROUP BY c.cohort_month
ORDER BY c.cohort_month;
    `.trim(),
    hint: 'Compute the next month safely across year boundaries using `strftime(\'%Y-%m\', date(cohort_month || \'-01\', \'+1 month\'))`.',
    explanation: 'String arithmetic breaks on `2026-12` → `2027-01`, whereas SQLite’s `date(..., \'+1 month\')` handles year rollover cleanly.',
  },
  {
    id: 'sql-moving-avg-7d',
    title: '7-Day Trailing Average Revenue',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Window', 'ROWS BETWEEN', 'ROUND'],
    prompt: 'Assuming `daily_rev` has one row per date with no missing dates, return `dt`, `revenue`, and `avg_7d` — the trailing average of the **current row plus up to 6 preceding rows**, rounded to **2 decimals**. Order by `dt` ascending.',
    schemaSql: `
      CREATE TABLE daily_rev (
        dt TEXT PRIMARY KEY,
        revenue REAL
      );
    `,
    seedSql: `
      INSERT INTO daily_rev VALUES
      ('2026-01-01', 100), ('2026-01-02', 200), ('2026-01-03', 150),
      ('2026-01-04', 250), ('2026-01-05', 300), ('2026-01-06', 200),
      ('2026-01-07', 200), ('2026-01-08', 240);
    `,
    hiddenSeedSql: `
      INSERT INTO daily_rev VALUES
      ('2026-02-01', 10), ('2026-02-02', 20), ('2026-02-03', 30);
    `,
    tables: [{ name: 'daily_rev', columns: [{ name: 'dt', type: 'TEXT' }, { name: 'revenue', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: dt, revenue, avg_7d\nSELECT dt, revenue\nFROM daily_rev\n`,
    solutionSql: `
SELECT
  dt,
  revenue,
  ROUND(AVG(revenue) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS avg_7d
FROM daily_rev
ORDER BY dt;
    `.trim(),
    hint: 'Use `AVG(revenue) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`.',
    explanation: 'Early rows automatically average over however many days exist (1, 2, …, 6) before stabilizing to a full 7-row window.',
  },
  {
    id: 'sql-net-balance',
    title: 'Running Account Balance',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'DataLemur style',
    tags: ['CASE WHEN', 'SUM OVER', 'Window'],
    prompt: 'Using `transactions` (`tx_type` is `deposit` or `withdrawal`), compute each account’s running `balance` after every transaction. Return `account_id`, `tx_id`, and `balance`, ordered by `account_id`, `tx_id`.',
    schemaSql: `
      CREATE TABLE transactions (
        tx_id INTEGER PRIMARY KEY,
        account_id INTEGER,
        tx_type TEXT,
        amount REAL
      );
    `,
    seedSql: `
      INSERT INTO transactions VALUES
      (1, 100, 'deposit', 500),
      (2, 100, 'withdrawal', 120),
      (3, 100, 'withdrawal', 80),
      (4, 200, 'deposit', 200),
      (5, 200, 'withdrawal', 250);
    `,
    hiddenSeedSql: `
      INSERT INTO transactions VALUES
      (1, 7, 'deposit', 100),
      (2, 7, 'deposit', 50),
      (3, 7, 'withdrawal', 75);
    `,
    tables: [{ name: 'transactions', columns: [{ name: 'tx_id', type: 'INTEGER' }, { name: 'account_id', type: 'INTEGER' }, { name: 'tx_type', type: 'TEXT' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: account_id, tx_id, balance\nSELECT account_id, tx_id\nFROM transactions\n`,
    solutionSql: `
SELECT
  account_id,
  tx_id,
  SUM(CASE WHEN tx_type = 'deposit' THEN amount ELSE -amount END)
    OVER (PARTITION BY account_id ORDER BY tx_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS balance
FROM transactions
ORDER BY account_id, tx_id;
    `.trim(),
    hint: 'Negate `amount` inside a `CASE WHEN` expression directly inside `SUM(...) OVER (...)`.',
    explanation: 'Signed amounts turn deposits and withdrawals into a single clean running total partitioned per account.',
  },
  {
    id: 'sql-manager-direct-reports',
    title: 'Managers With 3+ Direct Reports',
    difficulty: 'Medium',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Self-Join', 'GROUP BY', 'HAVING'],
    prompt: 'Return the `name` of every manager who has **at least 3 direct reports** in `employees`, along with `direct_reports` count. Order by `direct_reports` descending then `name` ascending.',
    schemaSql: `
      CREATE TABLE employees (
        emp_id INTEGER PRIMARY KEY,
        name TEXT,
        manager_id INTEGER
      );
    `,
    seedSql: `
      INSERT INTO employees VALUES
      (1, 'Alice', NULL),
      (2, 'Bob', 1),
      (3, 'Carol', 1),
      (4, 'Dave', 1),
      (5, 'Eve', 2),
      (6, 'Frank', 2);
    `,
    hiddenSeedSql: `
      INSERT INTO employees VALUES
      (10, 'Zoe', NULL),
      (11, 'A', 10), (12, 'B', 10), (13, 'C', 10), (14, 'D', 10);
    `,
    tables: [{ name: 'employees', columns: [{ name: 'emp_id', type: 'INTEGER' }, { name: 'name', type: 'TEXT' }, { name: 'manager_id', type: 'INTEGER' }] }],
    orderSensitive: true,
    starterSql: `-- Return: name, direct_reports\nSELECT m.name, COUNT(*) AS direct_reports\nFROM employees e\nJOIN employees m ON e.manager_id = m.emp_id\n`,
    solutionSql: `
SELECT m.name, COUNT(*) AS direct_reports
FROM employees e
JOIN employees m ON e.manager_id = m.emp_id
GROUP BY m.emp_id, m.name
HAVING COUNT(*) >= 3
ORDER BY direct_reports DESC, m.name ASC;
    `.trim(),
    hint: 'Group by both `m.emp_id` and `m.name` in case two managers share the same first name.',
    explanation: 'Self-joining `employees` as report (`e`) and manager (`m`) is the standard pattern for hierarchical org-chart questions.',
  },
  {
    id: 'sql-most-frequent-pair',
    title: 'Co-Purchased Product Pairs',
    difficulty: 'Medium',
    role: 'DS Core',
    sourceStyle: 'DataLemur style',
    tags: ['Self-Join', 'Market Basket'],
    prompt: 'Using `order_items`, count how many distinct orders contain **both** `product_a` and `product_b` (with `product_a < product_b` to avoid duplicates and self-pairs). Return `product_a`, `product_b`, and `pair_orders`, ordered by `pair_orders` descending, `product_a`, `product_b`.',
    schemaSql: `
      CREATE TABLE order_items (
        order_id INTEGER,
        product TEXT
      );
    `,
    seedSql: `
      INSERT INTO order_items VALUES
      (1, 'milk'), (1, 'bread'), (1, 'eggs'),
      (2, 'milk'), (2, 'bread'),
      (3, 'bread'), (3, 'eggs'),
      (4, 'milk'), (4, 'milk');
    `,
    hiddenSeedSql: `
      INSERT INTO order_items VALUES
      (1, 'a'), (1, 'b'), (2, 'a'), (2, 'b'), (2, 'c'), (3, 'b'), (3, 'c');
    `,
    tables: [{ name: 'order_items', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'product', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: product_a, product_b, pair_orders\nSELECT a.product AS product_a, b.product AS product_b\nFROM order_items a\nJOIN order_items b ON a.order_id = b.order_id AND a.product < b.product\n`,
    solutionSql: `
SELECT
  a.product AS product_a,
  b.product AS product_b,
  COUNT(DISTINCT a.order_id) AS pair_orders
FROM order_items a
JOIN order_items b
  ON a.order_id = b.order_id
 AND a.product < b.product
GROUP BY a.product, b.product
ORDER BY pair_orders DESC, product_a ASC, product_b ASC;
    `.trim(),
    hint: 'Join `order_items` to itself on the same `order_id` with `a.product < b.product`, and use `COUNT(DISTINCT a.order_id)`.',
    explanation: 'The strict `<` inequality prevents both `(milk, milk)` self-pairs and counting `(bread, milk)` separately from `(milk, bread)`.',
  },
  {
    id: 'sql-user-first-device',
    title: 'First Session Device Per User',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['ROW_NUMBER', 'Window'],
    prompt: 'Return each `user_id` and the `device` used on their **earliest session** (tie-break by `session_id` ascending) as `first_device`. Order by `user_id` ascending.',
    schemaSql: `
      CREATE TABLE sessions (
        session_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        started_at TEXT,
        device TEXT
      );
    `,
    seedSql: `
      INSERT INTO sessions VALUES
      (1, 10, '2026-04-02 10:00', 'desktop'),
      (2, 10, '2026-04-01 09:00', 'mobile'),
      (3, 11, '2026-04-03 12:00', 'tablet'),
      (4, 12, '2026-04-01 08:00', 'web'),
      (5, 12, '2026-04-01 08:00', 'mobile');
    `,
    hiddenSeedSql: `
      INSERT INTO sessions VALUES
      (10, 5, '2026-05-01 11:00', 'mobile'),
      (11, 5, '2026-05-01 10:00', 'desktop');
    `,
    tables: [{ name: 'sessions', columns: [{ name: 'session_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'started_at', type: 'TEXT' }, { name: 'device', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, first_device\nWITH ranked AS (\n  SELECT user_id, device,\n    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY started_at, session_id) AS rn\n  FROM sessions\n)\nSELECT \nFROM ranked\n`,
    solutionSql: `
WITH ranked AS (
  SELECT
    user_id,
    device,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY started_at, session_id) AS rn
  FROM sessions
)
SELECT user_id, device AS first_device
FROM ranked
WHERE rn = 1
ORDER BY user_id;
    `.trim(),
    hint: 'Partition by `user_id`, order by `started_at, session_id`, and keep `rn = 1`.',
    explanation: '`ROW_NUMBER()` gives a deterministic single row per user even when two sessions share the exact same timestamp.',
  },
  {
    id: 'sql-pct-of-total-cat',
    title: 'Category Share of Monthly Revenue',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'DataLemur style',
    tags: ['Window', 'SUM OVER', 'Percentage'],
    prompt: 'For each `month` (`YYYY-MM`) and `category` in `monthly_sales`, return `month`, `category`, `revenue`, and `share_pct` (percentage of that **month’s** total revenue, rounded to 2 decimals). Order by `month` ascending, `category` ascending.',
    schemaSql: `
      CREATE TABLE monthly_sales (
        month TEXT,
        category TEXT,
        revenue REAL
      );
    `,
    seedSql: `
      INSERT INTO monthly_sales VALUES
      ('2026-01', 'Books', 200),
      ('2026-01', 'Tech', 300),
      ('2026-02', 'Books', 100),
      ('2026-02', 'Tech', 300),
      ('2026-02', 'Home', 100);
    `,
    hiddenSeedSql: `
      INSERT INTO monthly_sales VALUES
      ('2026-03', 'A', 50),
      ('2026-03', 'B', 150);
    `,
    tables: [{ name: 'monthly_sales', columns: [{ name: 'month', type: 'TEXT' }, { name: 'category', type: 'TEXT' }, { name: 'revenue', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: month, category, revenue, share_pct\nSELECT month, category, revenue\nFROM monthly_sales\n`,
    solutionSql: `
SELECT
  month,
  category,
  revenue,
  ROUND(100.0 * revenue / SUM(revenue) OVER (PARTITION BY month), 2) AS share_pct
FROM monthly_sales
ORDER BY month, category;
    `.trim(),
    hint: 'Use `SUM(revenue) OVER (PARTITION BY month)` as the denominator so each row sees its own month’s total.',
    explanation: 'Window totals eliminate the need for a separate monthly CTE and self-join.',
  },
  {
    id: 'sql-churned-users-prev-month',
    title: 'Churned Users in February 2026',
    difficulty: 'Medium',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['Anti-join', 'DISTINCT', 'Dates'],
    prompt: 'Return every distinct `user_id` who was active in **`2026-01`** but had **zero activity in `2026-02`**. Order by `user_id` ascending.',
    schemaSql: `
      CREATE TABLE user_activity (
        user_id INTEGER,
        activity_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO user_activity VALUES
      (1, '2026-01-05'), (1, '2026-02-10'),
      (2, '2026-01-12'), (2, '2026-01-25'),
      (3, '2026-01-31'), (3, '2026-03-01'),
      (4, '2026-02-14');
    `,
    hiddenSeedSql: `
      INSERT INTO user_activity VALUES
      (10, '2026-01-01'),
      (11, '2026-01-15'), (11, '2026-02-01');
    `,
    tables: [{ name: 'user_activity', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'activity_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id\nWITH jan AS (\n  SELECT DISTINCT user_id FROM user_activity WHERE strftime('%Y-%m', activity_date) = '2026-01'\n),\nfeb AS (\n  SELECT DISTINCT user_id FROM user_activity WHERE strftime('%Y-%m', activity_date) = '2026-02'\n)\nSELECT \nFROM jan\n`,
    solutionSql: `
WITH jan AS (
  SELECT DISTINCT user_id
  FROM user_activity
  WHERE strftime('%Y-%m', activity_date) = '2026-01'
),
feb AS (
  SELECT DISTINCT user_id
  FROM user_activity
  WHERE strftime('%Y-%m', activity_date) = '2026-02'
)
SELECT j.user_id
FROM jan j
LEFT JOIN feb f ON j.user_id = f.user_id
WHERE f.user_id IS NULL
ORDER BY j.user_id;
    `.trim(),
    hint: 'Build distinct user sets for `2026-01` and `2026-02`, then anti-join `jan` against `feb`.',
    explanation: 'Notice user 3 returned in March — they still count as churned for February.',
  },
];
