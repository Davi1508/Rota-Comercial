-- Promoção: contas criadas até 31/01/2027 23:59 (Bahia) ganham 30 dias de teste; depois volta a 7 sozinho.
alter table public.profiles alter column trial_ate set default
  (now() + case when now() < timestamptz '2027-02-01 00:00:00-03' then interval '30 days' else interval '7 days' end);
