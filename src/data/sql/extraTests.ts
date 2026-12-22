export interface ExtraSqlSeed {
  label: string;
  seedSql: string;
}

/** Two additional hidden edge-case databases per SQL problem (1 visible + 3 hidden = 4 total). */
export const SQL_EXTRA_HIDDEN_TESTS: Record<string, ExtraSqlSeed[]> = {
  'sql-repeat-buyers': [
    {
      label: 'Year boundaries',
      seedSql: `INSERT INTO orders VALUES (1, 1, '2026-01-01', 10), (2, 1, '2026-12-31', 10), (3, 2, '2025-12-31', 10), (4, 2, '2027-01-01', 10);`,
    },
    {
      label: 'No qualifiers',
      seedSql: `INSERT INTO orders VALUES (1, 5, '2026-03-01', 10), (2, 6, '2026-04-01', 10), (3, 7, '2025-05-01', 10), (4, 7, '2025-06-01', 10);`,
    },
  ],
  'sql-unclaimed-promo': [
    {
      label: 'Everyone ordered',
      seedSql: `INSERT INTO users VALUES (1, 'A', '2026-01-01'), (2, 'B', '2026-01-02'); INSERT INTO orders VALUES (1, 1, 10), (2, 2, 20);`,
    },
    {
      label: 'Zero orders total',
      seedSql: `INSERT INTO users VALUES (3, 'C', '2026-01-03'), (1, 'A', '2026-01-01');`,
    },
  ],
  'sql-second-highest': [
    {
      label: 'All identical salaries',
      seedSql: `INSERT INTO employees VALUES (1, 'A', 100), (2, 'B', 100), (3, 'C', 100);`,
    },
    {
      label: 'Single employee',
      seedSql: `INSERT INTO employees VALUES (1, 'Solo', 75000);`,
    },
  ],
  'sql-device-pivot': [
    {
      label: 'Desktop only',
      seedSql: `INSERT INTO sessions VALUES (1, 1, 'web'), (2, 2, 'web'), (3, 3, 'tablet');`,
    },
    {
      label: 'Mixed mobile OS',
      seedSql: `INSERT INTO sessions VALUES (1, 1, 'ios'), (2, 2, 'ios'), (3, 3, 'android'), (4, 4, 'other');`,
    },
  ],
  'sql-products-no-orders': [
    {
      label: 'Only inactive unsold',
      seedSql: `INSERT INTO products VALUES (1, 'A', 0), (2, 'B', 1); INSERT INTO order_items VALUES (1, 2, 3);`,
    },
    {
      label: 'Multiple active unsorted',
      seedSql: `INSERT INTO products VALUES (5, 'E', 1), (2, 'B', 1), (4, 'D', 0), (1, 'A', 1); INSERT INTO order_items VALUES (1, 4, 1);`,
    },
  ],
  'sql-conversion-rate': [
    {
      label: 'All or none activated',
      seedSql: `INSERT INTO signups VALUES (1, '2026-06-01', 1), (2, '2026-06-01', 1), (3, '2026-06-02', 0), (4, '2026-06-02', 0);`,
    },
    {
      label: 'Rounding check',
      seedSql: `INSERT INTO signups VALUES (1, '2026-06-10', 1), (2, '2026-06-10', 0), (3, '2026-06-10', 0), (4, '2026-06-11', 1), (5, '2026-06-11', 1), (6, '2026-06-11', 0);`,
    },
  ],
  'sql-avg-selling-price': [
    {
      label: 'All products unsold',
      seedSql: `INSERT INTO prices VALUES (1, '2026-01-01', '2026-01-31', 25), (2, '2026-01-01', '2026-01-31', 40);`,
    },
    {
      label: 'Boundary date sales',
      seedSql: `INSERT INTO prices VALUES (1, '2026-03-01', '2026-03-10', 10), (1, '2026-03-11', '2026-03-20', 25); INSERT INTO units_sold VALUES (1, '2026-03-01', 2), (1, '2026-03-20', 4), (1, '2026-03-21', 99);`,
    },
  ],
  'sql-high-value-single-order': [
    {
      label: 'Exact threshold & ties',
      seedSql: `INSERT INTO orders VALUES (1, 5, 250.0), (2, 2, 250.0), (3, 3, 249.9), (4, 4, 300.0), (5, 4, 1.0);`,
    },
    {
      label: 'All repeat buyers',
      seedSql: `INSERT INTO orders VALUES (1, 1, 500.0), (2, 1, 500.0), (3, 2, 300.0), (4, 2, 100.0);`,
    },
  ],
  'sql-duplicate-emails': [
    {
      label: 'No duplicates',
      seedSql: `INSERT INTO accounts VALUES (1, 'a@co.com'), (2, 'b@co.com'), (3, 'c@co.com');`,
    },
    {
      label: 'Mixed case triples',
      seedSql: `INSERT INTO accounts VALUES (1, 'Z@X.IO'), (2, 'z@x.io'), (3, 'Z@x.io'), (4, 'a@x.io'), (5, 'A@X.IO');`,
    },
  ],
  'sql-pages-zero-likes': [
    {
      label: 'Every page liked',
      seedSql: `INSERT INTO pages VALUES (1, 'A'), (2, 'B'); INSERT INTO page_likes VALUES (1, 1, '2026-01-01'), (2, 2, '2026-01-02');`,
    },
    {
      label: 'Unsorted zero-like pages',
      seedSql: `INSERT INTO pages VALUES (300, 'C'), (100, 'A'), (200, 'B'); INSERT INTO page_likes VALUES (9, 200, '2026-01-01');`,
    },
  ],
  'sql-first-login-date': [
    {
      label: 'Same-day duplicate logins',
      seedSql: `INSERT INTO activity VALUES (1, 1, '2026-05-05', 0), (1, 2, '2026-05-05', 3), (2, 1, '2026-04-01', 1);`,
    },
    {
      label: 'Reverse chronological inserts',
      seedSql: `INSERT INTO activity VALUES (5, 1, '2026-10-10', 1), (5, 1, '2026-01-02', 2), (2, 1, '2026-09-09', 4);`,
    },
  ],
  'sql-sales-by-channel': [
    {
      label: 'Single channel 100%',
      seedSql: `INSERT INTO sales VALUES (1, 'app', 50.0), (2, 'app', 150.0);`,
    },
    {
      label: 'Three-way uneven rounding',
      seedSql: `INSERT INTO sales VALUES (1, 'web', 10.0), (2, 'app', 10.0), (3, 'store', 10.0), (4, 'web', 1.0);`,
    },
  ],
  'sql-weekend-vs-weekday': [
    {
      label: 'Weekdays only',
      seedSql: `INSERT INTO orders VALUES (1, '2026-06-01', 20.0), (2, '2026-06-02', 30.0);`,
    },
    {
      label: 'Weekend only (Sat & Sun)',
      seedSql: `INSERT INTO orders VALUES (1, '2026-06-06', 45.5), (2, '2026-06-07', 54.5);`,
    },
  ],
  'sql-tweets-histogram': [
    {
      label: 'Boundary 2025/2027 excluded',
      seedSql: `INSERT INTO posts VALUES (1, 1, '2025-12-31'), (2, 1, '2026-01-01'), (3, 1, '2026-12-31'), (4, 1, '2027-01-01'), (5, 2, '2026-06-01');`,
    },
    {
      label: 'Multiple users same bucket',
      seedSql: `INSERT INTO posts VALUES (1, 1, '2026-02-01'), (2, 1, '2026-02-02'), (3, 2, '2026-03-01'), (4, 2, '2026-03-02'), (5, 3, '2026-04-01'), (6, 3, '2026-04-02');`,
    },
  ],
  'sql-employee-bonus': [
    {
      label: 'All NULL bonuses',
      seedSql: `INSERT INTO employees VALUES (1, 'Zara'), (2, 'Adam');`,
    },
    {
      label: 'Exact 1000 excluded',
      seedSql: `INSERT INTO employees VALUES (1, 'A'), (2, 'B'), (3, 'C'); INSERT INTO bonuses VALUES (1, 0), (2, 1000), (3, 999);`,
    },
  ],
  'sql-top-selling-day': [
    {
      label: 'Tie picks earliest date',
      seedSql: `INSERT INTO orders VALUES (1, '2026-08-05', 100), (2, '2026-08-02', 100), (3, '2026-08-09', 50);`,
    },
    {
      label: 'Many small orders beat one big',
      seedSql: `INSERT INTO orders VALUES (1, '2026-01-01', 200), (2, '2026-01-02', 80), (3, '2026-01-02', 80), (4, '2026-01-02', 80);`,
    },
  ],
  'sql-active-users-7d': [
    {
      label: 'Out-of-range events ignored',
      seedSql: `INSERT INTO app_events VALUES (1, 1, '2026-06-30', 'open'), (2, 2, '2026-07-08', 'open'), (3, 3, '2026-07-04', 'open');`,
    },
    {
      label: 'Many events same user',
      seedSql: `INSERT INTO app_events VALUES (1, 1, '2026-07-01', 'a'), (2, 1, '2026-07-01', 'b'), (3, 1, '2026-07-01', 'c'), (4, 2, '2026-07-07', 'a'), (5, 3, '2026-07-07', 'a');`,
    },
  ],
  'sql-salary-gap': [
    {
      label: 'All equal salaries',
      seedSql: `INSERT INTO employees VALUES (1, 'A', 100000), (2, 'B', 100000);`,
    },
    {
      label: 'Tie-break by emp_id',
      seedSql: `INSERT INTO employees VALUES (1, 'Low', 50000), (5, 'HighB', 120000), (3, 'HighA', 120000);`,
    },
  ],
  'sql-dept-top-earner': [
    {
      label: 'Three-way tie at top',
      seedSql: `INSERT INTO employees VALUES (1, 'C', 'Ops', 90), (2, 'A', 'Ops', 90), (3, 'B', 'Ops', 90), (4, 'D', 'Ops', 80);`,
    },
    {
      label: 'Single person per dept',
      seedSql: `INSERT INTO employees VALUES (1, 'Z', 'HR', 70), (2, 'M', 'Eng', 120);`,
    },
  ],
  'sql-third-transaction': [
    {
      label: 'Same-day tx_id tie-break',
      seedSql: `INSERT INTO transactions VALUES (10, 1, 5, '2026-01-01'), (2, 1, 1, '2026-01-01'), (5, 1, 3, '2026-01-01'), (9, 1, 4, '2026-01-01');`,
    },
    {
      label: 'No user reaches 3',
      seedSql: `INSERT INTO transactions VALUES (1, 1, 10, '2026-01-01'), (2, 1, 20, '2026-01-02'), (3, 2, 30, '2026-01-03');`,
    },
  ],
  'sql-rolling-revenue': [
    {
      label: 'Only 2 rows',
      seedSql: `INSERT INTO daily_sales VALUES ('2026-09-01', 10), ('2026-09-02', 25);`,
    },
    {
      label: 'With zero days',
      seedSql: `INSERT INTO daily_sales VALUES ('2026-09-01', 100), ('2026-09-02', 0), ('2026-09-03', 0), ('2026-09-04', 50);`,
    },
  ],
  'sql-day1-retention': [
    {
      label: 'Month rollover retention',
      seedSql: `INSERT INTO users VALUES (1, '2026-01-31'), (2, '2026-02-28'); INSERT INTO events VALUES (1, '2026-02-01'), (2, '2026-03-02');`,
    },
    {
      label: 'Duplicate D1 events deduplicated',
      seedSql: `INSERT INTO users VALUES (1, '2026-05-01'), (2, '2026-05-01'), (3, '2026-05-01'), (4, '2026-05-01'); INSERT INTO events VALUES (1, '2026-05-02'), (1, '2026-05-02'), (1, '2026-05-02');`,
    },
  ],
  'sql-consecutive-logins': [
    {
      label: 'Month boundary streak',
      seedSql: `INSERT INTO logins VALUES (1, '2026-01-30'), (1, '2026-01-31'), (1, '2026-02-01'), (2, '2026-01-30'), (2, '2026-02-01');`,
    },
    {
      label: 'Duplicates do not count as streak',
      seedSql: `INSERT INTO logins VALUES (7, '2026-06-01'), (7, '2026-06-01'), (7, '2026-06-02'), (7, '2026-06-02'), (8, '2026-06-01'), (8, '2026-06-02'), (8, '2026-06-03'), (8, '2026-06-05'), (8, '2026-06-06'), (8, '2026-06-07');`,
    },
  ],
  'sql-mom-growth': [
    {
      label: 'Year rollover Dec to Jan',
      seedSql: `INSERT INTO orders VALUES (1, '2026-12-10', 200), (2, '2027-01-05', 300), (3, '2027-02-01', 150);`,
    },
    {
      label: 'Single month',
      seedSql: `INSERT INTO orders VALUES (1, '2026-04-01', 50), (2, '2026-04-20', 50);`,
    },
  ],
  'sql-second-order-date': [
    {
      label: 'Same-day orders tie-broken',
      seedSql: `INSERT INTO orders VALUES (5, 1, '2026-03-01'), (2, 1, '2026-03-01'), (9, 1, '2026-03-05');`,
    },
    {
      label: 'Only single-order users',
      seedSql: `INSERT INTO orders VALUES (1, 1, '2026-01-01'), (2, 2, '2026-02-02');`,
    },
  ],
  'sql-view-to-purchase-funnel': [
    {
      label: 'All viewers convert',
      seedSql: `INSERT INTO events VALUES (1, 1, 'view'), (2, 1, 'cart'), (3, 1, 'purchase'), (4, 1, 'view');`,
    },
    {
      label: 'Direct buyers excluded',
      seedSql: `INSERT INTO events VALUES (1, 1, 'view'), (2, 2, 'purchase'), (3, 3, 'cart'), (4, 3, 'purchase'), (5, 4, 'view'), (6, 4, 'purchase');`,
    },
  ],
  'sql-running-total-users': [
    {
      label: 'Gaps between dates',
      seedSql: `INSERT INTO signups VALUES (1, '2026-01-01'), (2, '2026-01-10'), (3, '2026-01-10'), (4, '2026-02-01');`,
    },
    {
      label: 'Single signup day',
      seedSql: `INSERT INTO signups VALUES (1, '2026-05-05'), (2, '2026-05-05');`,
    },
  ],
  'sql-signup-to-order-days': [
    {
      label: 'Order before signup excluded',
      seedSql: `INSERT INTO users VALUES (1, '2026-02-10'), (2, '2026-02-01'); INSERT INTO orders VALUES (1, 1, '2026-02-05'), (2, 2, '2026-02-05');`,
    },
    {
      label: 'Same-day first orders',
      seedSql: `INSERT INTO users VALUES (1, '2026-04-01'), (2, '2026-04-02'); INSERT INTO orders VALUES (1, 1, '2026-04-01'), (2, 2, '2026-04-05'), (3, 2, '2026-04-20');`,
    },
  ],
  'sql-session-gaps': [
    {
      label: 'Sub-minute seconds precision',
      seedSql: `INSERT INTO user_events VALUES (1, 1, '2026-01-01 00:00:00'), (2, 1, '2026-01-01 00:00:30'), (3, 1, '2026-01-01 01:00:30');`,
    },
    {
      label: 'Single event per user (empty)',
      seedSql: `INSERT INTO user_events VALUES (1, 1, '2026-01-01 08:00:00'), (2, 2, '2026-01-01 09:00:00');`,
    },
  ],
  'sql-top-product-category': [
    {
      label: 'Aggregates before ranking',
      seedSql: `INSERT INTO product_sales VALUES (1, 'A', 'X', 10), (2, 'A', 'X', 10), (3, 'A', 'X', 10), (4, 'A', 'Y', 25), (5, 'A', 'Z', 20);`,
    },
    {
      label: 'Tie at rank 2 keeps both',
      seedSql: `INSERT INTO product_sales VALUES (1, 'A', 'Top', 50), (2, 'A', 'Tie2', 30), (3, 'A', 'Tie1', 30), (4, 'A', 'Low', 10);`,
    },
  ],
  'sql-cohort-m1-retention': [
    {
      label: 'Multiple logins in same month',
      seedSql: `INSERT INTO logins VALUES (1, '2026-03-01'), (1, '2026-03-15'), (1, '2026-04-02'), (1, '2026-04-20'), (2, '2026-03-05');`,
    },
    {
      label: 'Skip month does not retain M1',
      seedSql: `INSERT INTO logins VALUES (1, '2026-05-01'), (1, '2026-07-01'), (2, '2026-05-02'), (3, '2026-06-01'), (3, '2026-07-05');`,
    },
  ],
  'sql-moving-avg-7d': [
    {
      label: 'Full 10-day sliding window',
      seedSql: `INSERT INTO daily_rev VALUES ('2026-01-01', 10), ('2026-01-02', 20), ('2026-01-03', 30), ('2026-01-04', 40), ('2026-01-05', 50), ('2026-01-06', 60), ('2026-01-07', 70), ('2026-01-08', 80), ('2026-01-09', 90), ('2026-01-10', 100);`,
    },
    {
      label: 'Single day',
      seedSql: `INSERT INTO daily_rev VALUES ('2026-04-01', 42.5);`,
    },
  ],
  'sql-net-balance': [
    {
      label: 'Negative overdraft balance',
      seedSql: `INSERT INTO transactions VALUES (1, 1, 'withdrawal', 100), (2, 1, 'deposit', 40), (3, 1, 'deposit', 60);`,
    },
    {
      label: 'Interleaved accounts',
      seedSql: `INSERT INTO transactions VALUES (1, 2, 'deposit', 50), (2, 1, 'deposit', 20), (3, 2, 'withdrawal', 10), (4, 1, 'withdrawal', 30);`,
    },
  ],
  'sql-manager-direct-reports': [
    {
      label: 'Duplicate manager names',
      seedSql: `INSERT INTO employees VALUES (1, 'Sam', NULL), (2, 'Sam', NULL), (3, 'R1', 1), (4, 'R2', 1), (5, 'R3', 1), (6, 'R4', 2), (7, 'R5', 2);`,
    },
    {
      label: 'No manager qualifies',
      seedSql: `INSERT INTO employees VALUES (1, 'Boss', NULL), (2, 'A', 1), (3, 'B', 1);`,
    },
  ],
  'sql-most-frequent-pair': [
    {
      label: 'Duplicate item inside order',
      seedSql: `INSERT INTO order_items VALUES (1, 'x'), (1, 'x'), (1, 'y'), (1, 'y'), (2, 'x'), (2, 'y');`,
    },
    {
      label: 'Single-item orders only',
      seedSql: `INSERT INTO order_items VALUES (1, 'a'), (2, 'b'), (3, 'a');`,
    },
  ],
  'sql-user-first-device': [
    {
      label: 'Same timestamp tie-break session_id',
      seedSql: `INSERT INTO sessions VALUES (9, 1, '2026-01-01 10:00', 'desktop'), (3, 1, '2026-01-01 10:00', 'ios');`,
    },
    {
      label: 'Many sessions unsorted',
      seedSql: `INSERT INTO sessions VALUES (1, 2, '2026-09-09 09:00', 'web'), (2, 2, '2026-01-01 01:00', 'android'), (3, 1, '2026-05-05 05:00', 'tablet');`,
    },
  ],
  'sql-pct-of-total-cat': [
    {
      label: 'Single category per month',
      seedSql: `INSERT INTO monthly_sales VALUES ('2026-04', 'Only', 123.45), ('2026-05', 'Solo', 50);`,
    },
    {
      label: 'Three equal shares (33.33)',
      seedSql: `INSERT INTO monthly_sales VALUES ('2026-06', 'C', 10), ('2026-06', 'A', 10), ('2026-06', 'B', 10);`,
    },
  ],
  'sql-churned-users-prev-month': [
    {
      label: 'Zero churn',
      seedSql: `INSERT INTO user_activity VALUES (1, '2026-01-10'), (1, '2026-02-10'), (2, '2026-01-20'), (2, '2026-02-20');`,
    },
    {
      label: 'Boundary Jan 31 / Mar 1',
      seedSql: `INSERT INTO user_activity VALUES (5, '2026-01-31'), (2, '2026-01-01'), (2, '2026-03-01'), (3, '2026-02-01');`,
    },
  ],
  'sql-median-order': [
    {
      label: 'Odd count unsorted',
      seedSql: `INSERT INTO orders VALUES (1, 100), (2, 5), (3, 40), (4, 15), (5, 999);`,
    },
    {
      label: 'Single order',
      seedSql: `INSERT INTO orders VALUES (1, 42.5);`,
    },
  ],
  'sql-top3-salaries': [
    {
      label: 'Ties beyond 3 rows kept',
      seedSql: `INSERT INTO employees VALUES (1, 'A', 'X', 100), (2, 'B', 'X', 100), (3, 'C', 'X', 90), (4, 'D', 'X', 80), (5, 'E', 'X', 80), (6, 'F', 'X', 70);`,
    },
    {
      label: 'Fewer than 3 unique salaries',
      seedSql: `INSERT INTO employees VALUES (1, 'Z', 'Y', 50), (2, 'A', 'Y', 50), (3, 'B', 'Y', 40);`,
    },
  ],
  'sql-first-last-touch': [
    {
      label: 'Same timestamp tie-break touch_id',
      seedSql: `INSERT INTO touches VALUES (10, 1, 'last', '2026-01-01 10:00'), (2, 1, 'first', '2026-01-01 10:00'), (5, 1, 'mid', '2026-01-01 10:00');`,
    },
    {
      label: 'Mix single and multi touch',
      seedSql: `INSERT INTO touches VALUES (1, 3, 'seo', '2026-02-01 08:00'), (2, 1, 'ads', '2026-02-02 08:00'), (3, 1, 'direct', '2026-02-01 08:00');`,
    },
  ],
  'sql-overlapping-subs': [
    {
      label: 'No overlaps at all',
      seedSql: `INSERT INTO subscriptions VALUES (1, 1, '2026-01-01', '2026-01-10'), (2, 1, '2026-01-11', '2026-01-20'), (3, 2, '2026-01-01', '2026-12-31');`,
    },
    {
      label: 'Nested containment overlap',
      seedSql: `INSERT INTO subscriptions VALUES (1, 4, '2026-01-01', '2026-12-31'), (2, 4, '2026-03-01', '2026-03-10'), (3, 2, '2026-05-01', '2026-05-05'), (4, 2, '2026-05-05', '2026-05-06');`,
    },
  ],
  'sql-longest-streak': [
    {
      label: 'Tie-break by user_id ascending',
      seedSql: `INSERT INTO user_logins VALUES (9, '2026-01-01'), (9, '2026-01-02'), (3, '2026-01-05'), (3, '2026-01-06');`,
    },
    {
      label: 'Year boundary streak',
      seedSql: `INSERT INTO user_logins VALUES (1, '2026-12-30'), (1, '2026-12-31'), (1, '2027-01-01'), (1, '2027-01-02'), (1, '2027-01-02');`,
    },
  ],
  'sql-cumulative-spend-cap': [
    {
      label: 'Everyone fits under 1000',
      seedSql: `INSERT INTO queue VALUES (1, 'First', 200, 1), (2, 'Second', 300, 2), (3, 'Last', 499, 3);`,
    },
    {
      label: 'Only turn 1 fits',
      seedSql: `INSERT INTO queue VALUES (9, 'Big', 900, 1), (1, 'Over', 101, 2);`,
    },
  ],
  'sql-yoy-growth-gaps': [
    {
      label: 'Multi-year gap only',
      seedSql: `INSERT INTO annual_rev VALUES (1, 2020, 100), (1, 2023, 200), (1, 2026, 300);`,
    },
    {
      label: 'Negative YoY drop',
      seedSql: `INSERT INTO annual_rev VALUES (2, 2024, 200), (2, 2025, 150), (2, 2026, 150);`,
    },
  ],
  'sql-percentile-90': [
    {
      label: 'Single delivery per city',
      seedSql: `INSERT INTO deliveries VALUES (1, 'BOS', 22), (2, 'ATL', 35);`,
    },
    {
      label: '20 rows exact index 18',
      seedSql: `INSERT INTO deliveries VALUES (1,'SF',1),(2,'SF',2),(3,'SF',3),(4,'SF',4),(5,'SF',5),(6,'SF',6),(7,'SF',7),(8,'SF',8),(9,'SF',9),(10,'SF',10),(11,'SF',11),(12,'SF',12),(13,'SF',13),(14,'SF',14),(15,'SF',15),(16,'SF',16),(17,'SF',17),(18,'SF',90),(19,'SF',95),(20,'SF',100);`,
    },
  ],
  'sql-ab-experiment-summary': [
    {
      label: 'Duplicate conversions deduplicated',
      seedSql: `INSERT INTO assignments VALUES (1,'control'),(2,'control'),(3,'treat'),(4,'treat'); INSERT INTO conversions VALUES (1),(1),(3),(3),(4);`,
    },
    {
      label: 'Negative lift',
      seedSql: `INSERT INTO assignments VALUES (1,'control'),(2,'control'),(3,'control'),(4,'control'),(5,'treat'),(6,'treat'),(7,'treat'),(8,'treat'); INSERT INTO conversions VALUES (1),(2),(3),(5);`,
    },
  ],
  'sql-sessionization-30m': [
    {
      label: 'Exact 30m stays same session',
      seedSql: `INSERT INTO clicks VALUES (1, 1, '2026-01-01 10:00:00'), (2, 1, '2026-01-01 10:30:00'), (3, 1, '2026-01-01 11:00:00'), (4, 1, '2026-01-01 11:30:01');`,
    },
    {
      label: 'Multi-user interleaved clicks',
      seedSql: `INSERT INTO clicks VALUES (1, 1, '2026-05-01 09:00:00'), (2, 2, '2026-05-01 09:05:00'), (3, 1, '2026-05-01 10:00:00'), (4, 2, '2026-05-01 09:10:00');`,
    },
  ],
  'sql-mutual-follows': [
    {
      label: 'Self-follow & dupes ignored',
      seedSql: `INSERT INTO follows VALUES (1, 1), (1, 2), (2, 1), (1, 2), (2, 1);`,
    },
    {
      label: 'One-way chain (empty)',
      seedSql: `INSERT INTO follows VALUES (1, 2), (2, 3), (3, 4);`,
    },
  ],
  'sql-peak-concurrent-users': [
    {
      label: 'Single session',
      seedSql: `INSERT INTO sessions VALUES (1, 10, 20);`,
    },
    {
      label: 'All simultaneous',
      seedSql: `INSERT INTO sessions VALUES (1, 0, 100), (2, 10, 50), (3, 20, 40), (4, 25, 30), (5, 40, 60);`,
    },
  ],
};
