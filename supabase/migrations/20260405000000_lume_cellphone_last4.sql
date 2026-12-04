-- Stop storing the full cellphone number; keep only the last 4 digits.
alter table public.profiles_lume drop column if exists cellphone;
alter table public.profiles_lume add column if not exists cellphone_last4 char(4);
