import type { SqlProblem } from '../../types/hub';

export const SQL_EASY_EXTRA: SqlProblem[] = [
  {
    id: 'sql-avg-selling-price',
    title: 'Average Selling Price per Product',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['LEFT JOIN', 'BETWEEN', 'ROUND'],
    prompt: 'Given `prices` (valid from `start_date` to `end_date` inclusive) and `units_sold`, compute each `product_id`’s weighted `average_price` rounded to **2 decimal places**. Products with no sales should return `0`. Order by `product_id` ascending.',
    schemaSql: `
      CREATE TABLE prices (
        product_id INTEGER,
        start_date TEXT,
        end_date TEXT,
        price INTEGER
      );
      CREATE TABLE units_sold (
        product_id INTEGER,
        purchase_date TEXT,
        units INTEGER
      );
    `,
    seedSql: `
      INSERT INTO prices VALUES
      (1, '2026-01-01', '2026-01-15', 10),
      (1, '2026-01-16', '2026-01-31', 20),
      (2, '2026-01-01', '2026-01-31', 15),
      (3, '2026-01-01', '2026-01-31', 30);
      INSERT INTO units_sold VALUES
      (1, '2026-01-05', 100),
      (1, '2026-01-20', 50),
      (2, '2026-01-10', 20);
    `,
    hiddenSeedSql: `
      INSERT INTO prices VALUES
      (10, '2026-02-01', '2026-02-10', 5),
      (10, '2026-02-11', '2026-02-28', 8),
      (11, '2026-02-01', '2026-02-28', 12);
      INSERT INTO units_sold VALUES
      (10, '2026-02-10', 30),
      (10, '2026-02-11', 10);
    `,
    tables: [
      { name: 'prices', columns: [{ name: 'product_id', type: 'INTEGER' }, { name: 'start_date', type: 'TEXT' }, { name: 'end_date', type: 'TEXT' }, { name: 'price', type: 'INTEGER' }] },
      { name: 'units_sold', columns: [{ name: 'product_id', type: 'INTEGER' }, { name: 'purchase_date', type: 'TEXT' }, { name: 'units', type: 'INTEGER' }] },
    ],
    orderSensitive: true,
    starterSql: `-- Return: product_id, average_price\nSELECT p.product_id\nFROM prices p\n`,
    solutionSql: `
SELECT
  p.product_id,
  ROUND(COALESCE(1.0 * SUM(p.price * u.units) / SUM(u.units), 0), 2) AS average_price
FROM prices p
LEFT JOIN units_sold u
  ON p.product_id = u.product_id
 AND u.purchase_date BETWEEN p.start_date AND p.end_date
GROUP BY p.product_id
ORDER BY p.product_id;
    `.trim(),
    hint: 'Put the `purchase_date BETWEEN start_date AND end_date` condition inside the `LEFT JOIN ... ON` clause so unsold products are preserved.',
    explanation: 'Multiplying by `1.0` prevents SQLite integer division, and `COALESCE(..., 0)` handles products with zero matching sales rows.',
  },
  {
    id: 'sql-high-value-single-order',
    title: 'High-Value Single-Order Customers',
    difficulty: 'Easy',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['GROUP BY', 'HAVING'],
    prompt: 'Find every `customer_id` who has placed **exactly 1 order** with total spend of **at least $250**. Return `customer_id` and `total_spend`, sorted by `total_spend` descending then `customer_id` ascending.',
    schemaSql: `
      CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        customer_id INTEGER,
        amount REAL
      );
    `,
    seedSql: `
      INSERT INTO orders VALUES
      (1, 10, 300.0),
      (2, 11, 180.0),
      (3, 11, 120.0),
      (4, 12, 249.99),
      (5, 13, 450.0),
      (6, 14, 250.0);
    `,
    hiddenSeedSql: `
      INSERT INTO orders VALUES
      (1, 20, 500.0),
      (2, 20, 10.0),
      (3, 21, 250.0),
      (4, 22, 250.0),
      (5, 23, 99.0);
    `,
    tables: [{ name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'customer_id', type: 'INTEGER' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: customer_id, total_spend\nSELECT customer_id, SUM(amount) AS total_spend\nFROM orders\n`,
    solutionSql: `
SELECT customer_id, SUM(amount) AS total_spend
FROM orders
GROUP BY customer_id
HAVING COUNT(*) = 1 AND SUM(amount) >= 250
ORDER BY total_spend DESC, customer_id ASC;
    `.trim(),
    hint: 'Combine both aggregate filters inside `HAVING` using `AND`.',
    explanation: '`HAVING COUNT(*) = 1` excludes repeat buyers like customer 11 even if their combined spend exceeds 250.',
  },
  {
    id: 'sql-duplicate-emails',
    title: 'Duplicate Account Emails',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['GROUP BY', 'HAVING', 'LOWER'],
    prompt: 'Return every email address (normalized to **lowercase**) that appears on **more than 1** account row in `accounts`, along with its count as `account_count`. Order by `email` ascending.',
    schemaSql: `
      CREATE TABLE accounts (
        account_id INTEGER PRIMARY KEY,
        email TEXT
      );
    `,
    seedSql: `
      INSERT INTO accounts VALUES
      (1, 'Alice@Co.com'),
      (2, 'bob@co.com'),
      (3, 'alice@co.com'),
      (4, 'carol@co.com'),
      (5, 'BOB@CO.COM'),
      (6, 'bob@co.com');
    `,
    hiddenSeedSql: `
      INSERT INTO accounts VALUES
      (1, 'x@y.com'),
      (2, 'X@Y.COM'),
      (3, 'unique@y.com');
    `,
    tables: [{ name: 'accounts', columns: [{ name: 'account_id', type: 'INTEGER' }, { name: 'email', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: email, account_count\nSELECT LOWER(email) AS email, COUNT(*) AS account_count\nFROM accounts\n`,
    solutionSql: `
SELECT LOWER(email) AS email, COUNT(*) AS account_count
FROM accounts
GROUP BY LOWER(email)
HAVING COUNT(*) > 1
ORDER BY email;
    `.trim(),
    hint: 'Normalize case with `LOWER(email)` in both `SELECT` and `GROUP BY`.',
    explanation: 'Grouping on raw `email` would split `Alice@Co.com` and `alice@co.com` into separate buckets and miss the duplicate.',
  },
  {
    id: 'sql-pages-zero-likes',
    title: 'Pages With Zero Likes',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'DataLemur style',
    tags: ['LEFT JOIN', 'Anti-join'],
    prompt: 'Return the `page_id` of every page in `pages` that has **no rows** in `page_likes`, ordered by `page_id` ascending.',
    schemaSql: `
      CREATE TABLE pages (
        page_id INTEGER PRIMARY KEY,
        page_name TEXT
      );
      CREATE TABLE page_likes (
        user_id INTEGER,
        page_id INTEGER,
        liked_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO pages VALUES
      (20001, 'SQL Tips'),
      (20045, 'Data Viz'),
      (20701, 'Prob Notes'),
      (20888, 'ML Ops');
      INSERT INTO page_likes VALUES
      (1, 20001, '2026-01-02'),
      (2, 20001, '2026-01-03'),
      (3, 20701, '2026-01-04');
    `,
    hiddenSeedSql: `
      INSERT INTO pages VALUES
      (10, 'A'),
      (20, 'B'),
      (30, 'C');
      INSERT INTO page_likes VALUES
      (1, 20, '2026-03-01');
    `,
    tables: [
      { name: 'pages', columns: [{ name: 'page_id', type: 'INTEGER' }, { name: 'page_name', type: 'TEXT' }] },
      { name: 'page_likes', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'page_id', type: 'INTEGER' }, { name: 'liked_date', type: 'TEXT' }] },
    ],
    orderSensitive: true,
    starterSql: `-- Return: page_id\nSELECT p.page_id\nFROM pages p\n`,
    solutionSql: `
SELECT p.page_id
FROM pages p
LEFT JOIN page_likes pl ON p.page_id = pl.page_id
WHERE pl.page_id IS NULL
ORDER BY p.page_id;
    `.trim(),
    hint: 'Use a `LEFT JOIN` and keep only rows where the right table’s key is `NULL`.',
    explanation: 'The `LEFT JOIN ... WHERE right.key IS NULL` anti-join pattern avoids `NOT IN` bugs when `NULL` values appear in the subquery.',
  },
  {
    id: 'sql-first-login-date',
    title: 'First Login Date Per Player',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['GROUP BY', 'MIN'],
    prompt: 'From the `activity` table, return each `player_id` and their earliest `event_date` as `first_login`. Order by `player_id` ascending.',
    schemaSql: `
      CREATE TABLE activity (
        player_id INTEGER,
        device_id INTEGER,
        event_date TEXT,
        games_played INTEGER
      );
    `,
    seedSql: `
      INSERT INTO activity VALUES
      (1, 2, '2026-03-01', 5),
      (1, 2, '2026-05-02', 6),
      (2, 3, '2026-06-25', 1),
      (3, 1, '2026-03-02', 0),
      (3, 4, '2026-07-03', 5);
    `,
    hiddenSeedSql: `
      INSERT INTO activity VALUES
      (9, 1, '2026-12-31', 2),
      (9, 1, '2026-01-01', 1),
      (4, 2, '2026-08-08', 3);
    `,
    tables: [{ name: 'activity', columns: [{ name: 'player_id', type: 'INTEGER' }, { name: 'device_id', type: 'INTEGER' }, { name: 'event_date', type: 'TEXT' }, { name: 'games_played', type: 'INTEGER' }] }],
    orderSensitive: true,
    starterSql: `-- Return: player_id, first_login\nSELECT player_id, MIN(event_date) AS first_login\nFROM activity\n`,
    solutionSql: `
SELECT player_id, MIN(event_date) AS first_login
FROM activity
GROUP BY player_id
ORDER BY player_id;
    `.trim(),
    hint: 'ISO date strings (`YYYY-MM-DD`) sort chronologically, so `MIN(event_date)` works directly.',
    explanation: 'This is the building block for cohort tables and Day-1 retention queries.',
  },
  {
    id: 'sql-sales-by-channel',
    title: 'Revenue Share by Channel',
    difficulty: 'Easy',
    role: 'DA Core',
    sourceStyle: 'DataLemur style',
    tags: ['GROUP BY', 'Percentage', 'ROUND'],
    prompt: 'Using `sales`, return each `channel`, its `revenue`, and its percentage share of total revenue as `pct_share` rounded to **2 decimal places**. Order by `revenue` descending.',
    schemaSql: `
      CREATE TABLE sales (
        sale_id INTEGER PRIMARY KEY,
        channel TEXT,
        amount REAL
      );
    `,
    seedSql: `
      INSERT INTO sales VALUES
      (1, 'web', 120.0),
      (2, 'app', 200.0),
      (3, 'web', 80.0),
      (4, 'store', 100.0);
    `,
    hiddenSeedSql: `
      INSERT INTO sales VALUES
      (1, 'app', 300.0),
      (2, 'web', 100.0);
    `,
    tables: [{ name: 'sales', columns: [{ name: 'sale_id', type: 'INTEGER' }, { name: 'channel', type: 'TEXT' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: channel, revenue, pct_share\nSELECT channel, SUM(amount) AS revenue\nFROM sales\n`,
    solutionSql: `
SELECT
  channel,
  SUM(amount) AS revenue,
  ROUND(100.0 * SUM(amount) / (SELECT SUM(amount) FROM sales), 2) AS pct_share
FROM sales
GROUP BY channel
ORDER BY revenue DESC;
    `.trim(),
    hint: 'Divide each channel’s `SUM(amount)` by a scalar subquery `(SELECT SUM(amount) FROM sales)` and multiply by `100.0`.',
    explanation: 'You could also use `SUM(SUM(amount)) OVER ()` — both avoid joining back to a separate total CTE.',
  },
  {
    id: 'sql-weekend-vs-weekday',
    title: 'Weekend vs Weekday Orders',
    difficulty: 'Easy',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['CASE WHEN', 'Dates', 'GROUP BY'],
    prompt: 'Classify each row in `orders` as `weekend` (Saturday/Sunday) or `weekday` (Monday–Friday) as `day_type`. Return `day_type`, `order_count`, and `total_revenue` rounded to 2 decimals. Order by `day_type` ascending. *(Hint: in SQLite, `strftime("%w", order_date)` returns `"0"` for Sunday and `"6"` for Saturday.)*',
    schemaSql: `
      CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        order_date TEXT,
        amount REAL
      );
    `,
    seedSql: `
      INSERT INTO orders VALUES
      (1, '2026-06-01', 40.0),
      (2, '2026-06-05', 55.0),
      (3, '2026-06-06', 80.0),
      (4, '2026-06-07', 65.0),
      (5, '2026-06-08', 25.0);
    `,
    hiddenSeedSql: `
      INSERT INTO orders VALUES
      (1, '2026-06-13', 100.0),
      (2, '2026-06-14', 50.0),
      (3, '2026-06-15', 75.0);
    `,
    tables: [{ name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'order_date', type: 'TEXT' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: day_type, order_count, total_revenue\nSELECT\n  CASE WHEN strftime('%w', order_date) IN ('0', '6') THEN 'weekend' ELSE 'weekday' END AS day_type\nFROM orders\n`,
    solutionSql: `
SELECT
  CASE WHEN strftime('%w', order_date) IN ('0', '6') THEN 'weekend' ELSE 'weekday' END AS day_type,
  COUNT(*) AS order_count,
  ROUND(SUM(amount), 2) AS total_revenue
FROM orders
GROUP BY day_type
ORDER BY day_type;
    `.trim(),
    hint: 'Compute `day_type` with `CASE WHEN strftime(\'%w\', order_date) IN (\'0\', \'6\') THEN \'weekend\' ELSE \'weekday\' END`, then group by it.',
    explanation: 'SQLite’s `strftime(\'%w\', ...)` maps Sunday=`0` through Saturday=`6` as text strings, making weekday vs weekend bucketing concise.',
  },
  {
    id: 'sql-tweets-histogram',
    title: 'Posts Per User Histogram',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'DataLemur style',
    tags: ['CTE', 'GROUP BY', 'Histogram'],
    prompt: 'Using `posts`, build a histogram of how many users wrote **exactly `k` posts** in `2026`. Return `post_bucket` (number of 2026 posts) and `users_num`, ordered by `post_bucket` ascending.',
    schemaSql: `
      CREATE TABLE posts (
        post_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        post_date TEXT
      );
    `,
    seedSql: `
      INSERT INTO posts VALUES
      (1, 10, '2026-01-10'),
      (2, 10, '2026-02-10'),
      (3, 11, '2026-03-01'),
      (4, 12, '2026-04-01'),
      (5, 13, '2025-12-30'),
      (6, 13, '2026-05-01');
    `,
    hiddenSeedSql: `
      INSERT INTO posts VALUES
      (1, 1, '2026-01-01'),
      (2, 1, '2026-01-02'),
      (3, 1, '2026-01-03'),
      (4, 2, '2026-01-01'),
      (5, 2, '2026-01-02'),
      (6, 3, '2026-01-01'),
      (7, 4, '2025-05-05');
    `,
    tables: [{ name: 'posts', columns: [{ name: 'post_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'post_date', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: post_bucket, users_num\nWITH counts AS (\n  SELECT user_id, COUNT(*) AS post_bucket\n  FROM posts\n  WHERE post_date >= '2026-01-01' AND post_date < '2027-01-01'\n  GROUP BY user_id\n)\nSELECT \nFROM counts\n`,
    solutionSql: `
WITH counts AS (
  SELECT user_id, COUNT(*) AS post_bucket
  FROM posts
  WHERE post_date >= '2026-01-01' AND post_date < '2027-01-01'
  GROUP BY user_id
)
SELECT post_bucket, COUNT(*) AS users_num
FROM counts
GROUP BY post_bucket
ORDER BY post_bucket;
    `.trim(),
    hint: 'Step 1 counts posts per `user_id` inside a CTE. Step 2 groups by that count.',
    explanation: 'The classic two-level aggregation ("histogram of counts") appears constantly in DataLemur interviews.',
  },
  {
    id: 'sql-employee-bonus',
    title: 'Employees Missing Bonus Threshold',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['LEFT JOIN', 'NULL'],
    prompt: 'Return `name` and `bonus` for every employee whose bonus is **strictly less than `1000`** OR who has **no bonus row at all**. Order by `name` ascending.',
    schemaSql: `
      CREATE TABLE employees (
        emp_id INTEGER PRIMARY KEY,
        name TEXT
      );
      CREATE TABLE bonuses (
        emp_id INTEGER PRIMARY KEY,
        bonus INTEGER
      );
    `,
    seedSql: `
      INSERT INTO employees VALUES
      (1, 'Brad'),
      (2, 'John'),
      (3, 'Dan'),
      (4, 'Thomas');
      INSERT INTO bonuses VALUES
      (3, 500),
      (4, 2000);
    `,
    hiddenSeedSql: `
      INSERT INTO employees VALUES
      (1, 'Amy'),
      (2, 'Ben'),
      (3, 'Cara');
      INSERT INTO bonuses VALUES
      (1, 999),
      (2, 1000);
    `,
    tables: [
      { name: 'employees', columns: [{ name: 'emp_id', type: 'INTEGER' }, { name: 'name', type: 'TEXT' }] },
      { name: 'bonuses', columns: [{ name: 'emp_id', type: 'INTEGER' }, { name: 'bonus', type: 'INTEGER' }] },
    ],
    orderSensitive: true,
    starterSql: `-- Return: name, bonus\nSELECT e.name, b.bonus\nFROM employees e\n`,
    solutionSql: `
SELECT e.name, b.bonus
FROM employees e
LEFT JOIN bonuses b ON e.emp_id = b.emp_id
WHERE b.bonus < 1000 OR b.bonus IS NULL
ORDER BY e.name;
    `.trim(),
    hint: 'Remember that `NULL < 1000` evaluates to `UNKNOWN`, not `TRUE`!',
    explanation: 'You must explicitly include `OR b.bonus IS NULL` after a `LEFT JOIN` so employees with missing bonus rows are not silently filtered out.',
  },
  {
    id: 'sql-top-selling-day',
    title: 'Highest Revenue Day',
    difficulty: 'Easy',
    role: 'DA Core',
    sourceStyle: 'Original',
    tags: ['GROUP BY', 'ORDER BY', 'LIMIT'],
    prompt: 'Return the single `order_date` with the **highest total `amount`** in `orders`, along with its `daily_revenue` rounded to 2 decimals. Break ties by earliest `order_date`.',
    schemaSql: `
      CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        order_date TEXT,
        amount REAL
      );
    `,
    seedSql: `
      INSERT INTO orders VALUES
      (1, '2026-04-01', 120.0),
      (2, '2026-04-01', 80.0),
      (3, '2026-04-02', 250.0),
      (4, '2026-04-03', 190.0),
      (5, '2026-04-03', 60.0);
    `,
    hiddenSeedSql: `
      INSERT INTO orders VALUES
      (1, '2026-05-10', 300.0),
      (2, '2026-05-11', 100.0),
      (3, '2026-05-11', 250.0);
    `,
    tables: [{ name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'order_date', type: 'TEXT' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: order_date, daily_revenue\nSELECT order_date, ROUND(SUM(amount), 2) AS daily_revenue\nFROM orders\n`,
    solutionSql: `
SELECT order_date, ROUND(SUM(amount), 2) AS daily_revenue
FROM orders
GROUP BY order_date
ORDER BY daily_revenue DESC, order_date ASC
LIMIT 1;
    `.trim(),
    hint: 'Group by `order_date`, sort by `daily_revenue DESC, order_date ASC`, and apply `LIMIT 1`.',
    explanation: 'Always specify a deterministic tie-breaker (`order_date ASC`) whenever using `LIMIT 1`.',
  },
  {
    id: 'sql-active-users-7d',
    title: 'Daily Active Users (Window)',
    difficulty: 'Easy',
    role: 'DA Core',
    sourceStyle: 'LeetCode SQL style',
    tags: ['COUNT DISTINCT', 'Dates'],
    prompt: 'Using `app_events`, return each `event_date` and its count of **distinct** active users as `dau` for dates from `2026-07-01` through `2026-07-07` inclusive. Order by `event_date` ascending.',
    schemaSql: `
      CREATE TABLE app_events (
        event_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        event_date TEXT,
        event_type TEXT
      );
    `,
    seedSql: `
      INSERT INTO app_events VALUES
      (1, 1, '2026-06-30', 'open'),
      (2, 1, '2026-07-01', 'open'),
      (3, 1, '2026-07-01', 'click'),
      (4, 2, '2026-07-01', 'open'),
      (5, 2, '2026-07-03', 'open'),
      (6, 3, '2026-07-03', 'scroll'),
      (7, 3, '2026-07-08', 'open');
    `,
    hiddenSeedSql: `
      INSERT INTO app_events VALUES
      (1, 9, '2026-07-02', 'open'),
      (2, 9, '2026-07-02', 'open'),
      (3, 8, '2026-07-07', 'click'),
      (4, 7, '2026-07-01', 'click');
    `,
    tables: [{ name: 'app_events', columns: [{ name: 'event_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'event_date', type: 'TEXT' }, { name: 'event_type', type: 'TEXT' }] }],
    orderSensitive: true,
    starterSql: `-- Return: event_date, dau\nSELECT event_date, COUNT(DISTINCT user_id) AS dau\nFROM app_events\n`,
    solutionSql: `
SELECT event_date, COUNT(DISTINCT user_id) AS dau
FROM app_events
WHERE event_date BETWEEN '2026-07-01' AND '2026-07-07'
GROUP BY event_date
ORDER BY event_date;
    `.trim(),
    hint: 'Filter the date range in `WHERE`, group by `event_date`, and use `COUNT(DISTINCT user_id)`.',
    explanation: 'A single user triggers multiple events per day, so `COUNT(*)` measures event volume instead of DAU.',
  },
  {
    id: 'sql-salary-gap',
    title: 'Employees Above Company Average',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'Original',
    tags: ['Subquery', 'Arithmetic', 'ROUND'],
    prompt: 'Return `emp_id`, `name`, and `diff_from_avg` (`salary - avg_company_salary`, rounded to 2 decimals) for every employee earning **strictly above** the overall company average. Order by `diff_from_avg` descending then `emp_id` ascending.',
    schemaSql: `
      CREATE TABLE employees (
        emp_id INTEGER PRIMARY KEY,
        name TEXT,
        salary REAL
      );
    `,
    seedSql: `
      INSERT INTO employees VALUES
      (1, 'Maya', 80000),
      (2, 'Liam', 100000),
      (3, 'Noah', 120000),
      (4, 'Ava', 140000);
    `,
    hiddenSeedSql: `
      INSERT INTO employees VALUES
      (1, 'Zoe', 90000),
      (2, 'Eli', 90000),
      (3, 'Kai', 150000);
    `,
    tables: [{ name: 'employees', columns: [{ name: 'emp_id', type: 'INTEGER' }, { name: 'name', type: 'TEXT' }, { name: 'salary', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: emp_id, name, diff_from_avg\nSELECT emp_id, name\nFROM employees\n`,
    solutionSql: `
SELECT
  emp_id,
  name,
  ROUND(salary - (SELECT AVG(salary) FROM employees), 2) AS diff_from_avg
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY diff_from_avg DESC, emp_id ASC;
    `.trim(),
    hint: 'Compare each row’s `salary` against the scalar subquery `(SELECT AVG(salary) FROM employees)`.',
    explanation: 'You cannot put `AVG(salary)` directly in a `WHERE` clause — a scalar subquery or window `AVG(salary) OVER ()` CTE gives every row access to the global mean.',
  },
];
