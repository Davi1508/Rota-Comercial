-- Promoção: contas criadas até 30/11/2026 23:59 (Bahia) ganham 14 dias de teste; depois volta a 7 sozinho.
alter table public.profiles alter column trial_ate set default
  (now() + case when now() < timestamptz '2026-12-01 00:00:00-03' then interval '14 days' else interval '7 days' end);
