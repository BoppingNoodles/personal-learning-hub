import type { SqlProblem } from '../../types/hub';

export const SQL_EASY_PROBLEMS: SqlProblem[] = [
  {
    id: 'sql-repeat-buyers',
    title: 'Repeat Buyers',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'DataLemur style',
    tags: ['GROUP BY', 'HAVING'],
    prompt: 'Given an `orders` table, find every `user_id` who placed **at least 2 orders** in `2026`, along with their total number of 2026 orders as `order_count`. Order the output by `user_id` ascending.',
    schemaSql: `
      CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        user_id INTEGER,
        order_date TEXT,
        amount REAL
      );
    `,
    seedSql: `
      INSERT INTO orders VALUES
      (1, 101, '2026-01-12', 45.0),
      (2, 101, '2026-03-04', 28.5),
      (3, 102, '2025-12-29', 60.0),
      (4, 102, '2026-02-14', 32.0),
      (5, 103, '2026-04-01', 15.0),
      (6, 103, '2026-04-05', 22.0),
      (7, 103, '2026-05-01', 90.0);
    `,
    hiddenSeedSql: `
      INSERT INTO orders VALUES
      (1, 201, '2025-07-01', 10.0),
      (2, 201, '2025-08-01', 20.0),
      (3, 202, '2026-01-01', 50.0),
      (4, 202, '2026-12-31', 55.0),
      (5, 203, '2026-06-15', 30.0);
    `,
    tables: [{ name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'order_date', type: 'TEXT' }, { name: 'amount', type: 'REAL' }] }],
    orderSensitive: true,
    starterSql: `-- Return: user_id, order_count\nSELECT \nFROM orders\n`,
    solutionSql: `
SELECT user_id, COUNT(*) AS order_count
FROM orders
WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'
GROUP BY user_id
HAVING COUNT(*) >= 2
ORDER BY user_id;
    `.trim(),
    hint: 'Filter rows to 2026 in `WHERE` first, group by `user_id`, and filter groups with `HAVING`.',
    explanation: '`WHERE` filters individual rows before grouping (catching the 2025 order for user 102!), while `HAVING` filters grouped counts after `GROUP BY`.',
  },
  {
    id: 'sql-unclaimed-promo',
    title: 'Users Without Any Orders',
    difficulty: 'Easy',
    role: 'DA Core',
    sourceStyle: 'LeetCode SQL style',
    tags: ['LEFT JOIN', 'Anti-join'],
    prompt: 'Return the `user_id` and `name` of every signed-up user who has **never placed an order**. Sort by `user_id` ascending.',
    schemaSql: `
      CREATE TABLE users (user_id INTEGER PRIMARY KEY, name TEXT, signup_date TEXT);
      CREATE TABLE orders (order_id INTEGER PRIMARY KEY, user_id INTEGER, amount REAL);
    `,
    seedSql: `
      INSERT INTO users VALUES (1, 'Maya', '2026-01-02'), (2, 'Liam', '2026-01-05'), (3, 'Noah', '2026-01-07'), (4, 'Priya', '2026-01-10');
      INSERT INTO orders VALUES (10, 1, 40.0), (11, 3, 22.0), (12, 3, 18.0);
    `,
    hiddenSeedSql: `
      INSERT INTO users VALUES (5, 'Ava', '2026-02-01'), (6, 'Ben', '2026-02-02');
      INSERT INTO orders VALUES (20, 6, 99.0);
    `,
    tables: [
      { name: 'users', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'name', type: 'TEXT' }, { name: 'signup_date', type: 'TEXT' }] },
      { name: 'orders', columns: [{ name: 'order_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'amount', type: 'REAL' }] },
    ],
    orderSensitive: true,
    starterSql: `-- Return: user_id, name\nSELECT u.user_id, u.name\nFROM users u\n`,
    solutionSql: `
SELECT u.user_id, u.name
FROM users u
LEFT JOIN orders o ON u.user_id = o.user_id
WHERE o.order_id IS NULL
ORDER BY u.user_id;
    `.trim(),
    hint: 'Use a `LEFT JOIN` from `users` to `orders`, then keep rows where the order side is `NULL`.',
    explanation: 'A `LEFT JOIN ... WHERE right.id IS NULL` (an anti-join) is one of the most frequent patterns in DA interviews for finding churned, inactive, or missing records.',
  },
  {
    id: 'sql-second-highest',
    title: 'Second Highest Distinct Salary',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'LeetCode SQL style',
    tags: ['Subquery', 'DISTINCT', 'NULL handling'],
    prompt: 'Return a single-row, single-column result named `second_highest` containing the **second highest distinct salary** from `employees`. If no second distinct salary exists, return `NULL`.',
    schemaSql: `
      CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, name TEXT, salary INTEGER);
    `,
    seedSql: `
      INSERT INTO employees VALUES (1, 'Alice', 140000), (2, 'Bob', 140000), (3, 'Chen', 120000), (4, 'Dana', 95000);
    `,
    hiddenSeedSql: `
      INSERT INTO employees VALUES (1, 'Solo', 100000), (2, 'Twin', 100000);
    `,
    tables: [{ name: 'employees', columns: [{ name: 'emp_id', type: 'INTEGER' }, { name: 'name', type: 'TEXT' }, { name: 'salary', type: 'INTEGER' }] }],
    orderSensitive: false,
    starterSql: `-- Return: second_highest\nSELECT \nFROM employees\n`,
    solutionSql: `
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
    `.trim(),
    hint: 'Take `MAX(salary)` strictly below the overall `MAX(salary)`. What does `MAX()` return on an empty set?',
    explanation: 'Using `MAX(salary) WHERE salary < (SELECT MAX(salary) ...)` handles both ties (two people tied at 140k) AND the edge case where all salaries are equal (returning `NULL` automatically instead of 0 rows!).',
  },
  {
    id: 'sql-device-pivot',
    title: 'Mobile vs Desktop Sessions',
    difficulty: 'Easy',
    role: 'DA Core',
    sourceStyle: 'DataLemur style',
    tags: ['CASE WHEN', 'Aggregation'],
    prompt: 'Given `sessions`, return one row with two columns: `mobile_sessions` (where `device` is `ios` or `android`) and `desktop_sessions` (where `device` is `web`).',
    schemaSql: `
      CREATE TABLE sessions (session_id INTEGER PRIMARY KEY, user_id INTEGER, device TEXT);
    `,
    seedSql: `
      INSERT INTO sessions VALUES
      (1, 1, 'ios'), (2, 1, 'web'), (3, 2, 'android'), (4, 3, 'web'), (5, 4, 'ios'), (6, 5, 'tablet');
    `,
    hiddenSeedSql: `
      INSERT INTO sessions VALUES (1, 1, 'web'), (2, 2, 'web'), (3, 3, 'android');
    `,
    tables: [{ name: 'sessions', columns: [{ name: 'session_id', type: 'INTEGER' }, { name: 'user_id', type: 'INTEGER' }, { name: 'device', type: 'TEXT' }] }],
    orderSensitive: false,
    starterSql: `-- Return: mobile_sessions, desktop_sessions\nSELECT \nFROM sessions;\n`,
    solutionSql: `
SELECT
  SUM(CASE WHEN device IN ('ios', 'android') THEN 1 ELSE 0 END) AS mobile_sessions,
  SUM(CASE WHEN device = 'web' THEN 1 ELSE 0 END) AS desktop_sessions
FROM sessions;
    `.trim(),
    hint: 'Use conditional aggregation: `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`. Notice `tablet` should be excluded from both counts!',
    explanation: 'Conditional aggregation with `CASE WHEN` turns long categorical rows into wide dashboard summary metrics cleanly in a single table scan.',
  },
  {
    id: 'sql-products-no-orders',
    title: 'Zero-Order Active Products',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'Original',
    tags: ['NOT EXISTS', 'Filtering'],
    prompt: 'Return `product_id` and `product_name` for every product with `is_active = 1` that has **zero** rows in `order_items`. Order by `product_id` ascending.',
    schemaSql: `
      CREATE TABLE products (product_id INTEGER PRIMARY KEY, product_name TEXT, is_active INTEGER);
      CREATE TABLE order_items (item_id INTEGER PRIMARY KEY, product_id INTEGER, qty INTEGER);
    `,
    seedSql: `
      INSERT INTO products VALUES (1, 'Mug', 1), (2, 'Hat', 1), (3, 'Old Shirt', 0), (4, 'Tote', 1);
      INSERT INTO order_items VALUES (1, 1, 2), (2, 1, 1);
    `,
    hiddenSeedSql: `
      INSERT INTO products VALUES (10, 'Pen', 1), (11, 'Pad', 0);
      INSERT INTO order_items VALUES (1, 11, 5);
    `,
    tables: [
      { name: 'products', columns: [{ name: 'product_id', type: 'INTEGER' }, { name: 'product_name', type: 'TEXT' }, { name: 'is_active', type: 'INTEGER' }] },
      { name: 'order_items', columns: [{ name: 'item_id', type: 'INTEGER' }, { name: 'product_id', type: 'INTEGER' }, { name: 'qty', type: 'INTEGER' }] },
    ],
    orderSensitive: true,
    starterSql: `-- Return: product_id, product_name\nSELECT p.product_id, p.product_name\nFROM products p\n`,
    solutionSql: `
SELECT p.product_id, p.product_name
FROM products p
WHERE p.is_active = 1
  AND NOT EXISTS (
    SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id
  )
ORDER BY p.product_id;
    `.trim(),
    hint: 'Combine `p.is_active = 1` with either `NOT EXISTS (...)` or a `LEFT JOIN ... WHERE oi.item_id IS NULL`.',
    explanation: '`NOT EXISTS` handles `NULL` foreign keys safely (unlike `NOT IN`, which silently returns 0 rows if the subquery contains any `NULL`!).',
  },
  {
    id: 'sql-conversion-rate',
    title: 'Daily Signup Activation Rate',
    difficulty: 'Easy',
    role: 'Shared',
    sourceStyle: 'DataLemur style',
    tags: ['Float division', 'GROUP BY'],
    prompt: 'For each `signup_date` in `signups`, compute the activation rate (`activated = 1` divided by total signups that day), **rounded to 2 decimals**, as `activation_rate`. Return `signup_date, activation_rate` ordered by `signup_date`.',
    schemaSql: `
      CREATE TABLE signups (user_id INTEGER PRIMARY KEY, signup_date TEXT, activated INTEGER);
    `,
    seedSql: `
      INSERT INTO signups VALUES
      (1, '2026-05-01', 1), (2, '2026-05-01', 0), (3, '2026-05-01', 1),
      (4, '2026-05-02', 0), (5, '2026-05-02', 1);
    `,
    hiddenSeedSql: `
      INSERT INTO signups VALUES
      (1, '2026-06-01', 0), (2, '2026-06-01', 0),
      (3, '2026-06-02', 1), (4, '2026-06-02', 1), (5, '2026-06-02', 0);
    `,
    tables: [{ name: 'signups', columns: [{ name: 'user_id', type: 'INTEGER' }, { name: 'signup_date', type: 'TEXT' }, { name: 'activated', type: 'INTEGER' }] }],
    orderSensitive: true,
    starterSql: `-- Watch out for integer division in SQLite!\n-- Return: signup_date, activation_rate\nSELECT signup_date, \nFROM signups\nGROUP BY signup_date\nORDER BY signup_date;\n`,
    solutionSql: `
SELECT
  signup_date,
  ROUND(1.0 * SUM(activated) / COUNT(*), 2) AS activation_rate
FROM signups
GROUP BY signup_date
ORDER BY signup_date;
    `.trim(),
    hint: 'Multiply by `1.0` (or `CAST(... AS REAL)`) before dividing — otherwise `2 / 3` truncates to `0` in SQLite!',
    explanation: 'Integer division truncation is the #1 bug in live SQL screens! Multiplying by `1.0` forces floating-point division (or simply `AVG(activated)` works in SQLite because `AVG` always returns a float).',
  },
];
