ALTER TABLE event_settings
  ADD COLUMN IF NOT EXISTS delegate_fee integer NOT NULL DEFAULT 850,
  ADD COLUMN IF NOT EXISTS delegation_fee integer NOT NULL DEFAULT 800,
  ADD COLUMN IF NOT EXISTS payment_deadline date DEFAULT DATE '2027-06-19';

UPDATE event_settings
SET delegate_fee = 850,
    delegation_fee = 800,
    payment_deadline = DATE '2027-06-19',
    included_services = 'Yemek, atıştırmalık vb.',
    payment_methods = 'PayTR güvenli ödeme formu',
    refund_policy = 'Etkinlik iptal edilmediği sürece ücret iadesi yapılmayacaktır.',
    updated_at = now()
WHERE id = 1;
