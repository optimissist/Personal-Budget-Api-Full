TRUNCATE transactions, envelopes RESTART IDENTITY CASCADE;

INSERT INTO envelopes (title, balance)
VALUES
  ('Groceries', 400.00),
  ('Rent', 1500.00),
  ('Gas', 150.00);

INSERT INTO transactions (envelope_id, amount, recipient, date)
VALUES
  (1, 62.35, 'Trader Joe''s', '2026-12-15'),
  (1, 18.90, 'Farmers Market', '2026-12-18'),
  (3, 45.00, 'Shell', '2026-12-17');