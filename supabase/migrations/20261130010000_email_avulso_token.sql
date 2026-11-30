-- Tokens de uso único para a função email-avulso (e-mail pontual pelo remetente do Rota).
create table if not exists public.email_avulso_tokens (hash text primary key, expira_em timestamptz not null);
alter table public.email_avulso_tokens enable row level security;
revoke all on public.email_avulso_tokens from anon, authenticated;
create or replace function public.email_token_usar(p text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare achou boolean;
begin
  delete from public.email_avulso_tokens where expira_em < now();
  delete from public.email_avulso_tokens where hash = encode(extensions.digest(p, 'sha256'), 'hex') returning true into achou;
  return coalesce(achou, false);
end $$;
revoke all on function public.email_token_usar(text) from public, anon, authenticated;
grant execute on function public.email_token_usar(text) to service_role;
