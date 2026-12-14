-- 巫·天機序 初始資料表
-- 原則：全部表開 RLS；扣次、寫入結果、付款開通只由伺服器（service_role）透過 security definer 函式完成。
-- 收費（2026-12-13 用戶決定）：不設會員。八字與紫微共用每月免費次數，超過後每次付費；
-- 流年大運每次付費；求籤、擲茭、每日運勢、求字、借庫免費，只設每日防濫用上限。

create extension if not exists pgcrypto;

-- ---------- 設定 ----------
create table public.settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
create policy settings_public_read on public.settings for select to anon, authenticated using (is_public);

insert into public.settings (key, value, is_public) values
  ('qian.max_attempts', '12', false);

create or replace function public.setting_int(p_key text) returns int
language sql stable security definer set search_path = public as $$
  select (value #>> '{}')::int from public.settings where key = p_key
$$;

-- ---------- 用戶 ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy profiles_own_read on public.profiles for select to authenticated using (id = auth.uid());

-- ---------- 次數規則 ----------
-- 每個功能屬於一個計次桶（bucket）；同一桶的功能共用次數，例如八字與紫微同屬 chart。
-- period：month 按吉隆坡月份、day 按吉隆坡日期重置。
-- device_limit / ip_limit：該期間的免費次數（ip_limit 擋清 cookie 換裝置）。
-- price_sen：免費用完後單次價格（仙）；null 表示不賣，用完就等下一期。
create table public.quota_rules (
  bucket text primary key,
  period text not null check (period in ('month', 'day')),
  device_limit int not null check (device_limit >= 0),
  ip_limit int not null check (ip_limit >= 0),
  price_sen int check (price_sen > 0),
  updated_at timestamptz not null default now()
);
alter table public.quota_rules enable row level security;
create policy quota_rules_public_read on public.quota_rules for select to anon, authenticated using (true);

create table public.feature_buckets (
  feature text primary key,
  bucket text not null references public.quota_rules (bucket)
);
alter table public.feature_buckets enable row level security;
create policy feature_buckets_public_read on public.feature_buckets for select to anon, authenticated using (true);

insert into public.quota_rules (bucket, period, device_limit, ip_limit, price_sen) values
  ('chart',   'month', 2, 20, 880),    -- 八字＋紫微合計每月 2 次免費，之後 RM8.8/次
  ('liunian', 'month', 0, 0, 880),     -- 流年大運：每次 RM8.8
  ('qian',    'day',  10, 60, null),   -- 求籤免費，每日防濫用上限
  ('jiaobei', 'day',  30, 150, null),  -- 擲茭免費，每日防濫用上限
  ('daily',   'day',  20, 150, null),  -- 每日運勢、求字、借庫免費，每日防濫用上限
  ('qiuzi',   'day',  10, 60, null),
  ('jieku',   'day',  10, 60, null);
insert into public.feature_buckets (feature, bucket) values
  ('bazi', 'chart'), ('ziwei', 'chart'), ('liunian', 'liunian'),
  ('qian', 'qian'), ('jiaobei', 'jiaobei'), ('daily', 'daily'), ('qiuzi', 'qiuzi'), ('jieku', 'jieku');

-- ---------- 次數 ----------
create table public.usage_counters (
  subject_type text not null check (subject_type in ('device', 'ip', 'user')),
  subject_hash text not null,
  feature text not null,           -- 存計次桶（bucket），不是單一功能
  period text not null,            -- 2026-12（月）或 2026-12-13（日）
  count int not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  primary key (subject_type, subject_hash, feature, period)
);
alter table public.usage_counters enable row level security; -- 無 policy：只限 service_role

-- ---------- 出生資料（會員） ----------
create table public.birth_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text,
  calendar text not null check (calendar in ('solar', 'lunar')),
  year int not null, month int not null, day int not null,
  is_leap_month boolean not null default false,
  birth_time time,
  time_unknown boolean not null default false,
  gender text not null check (gender in ('male', 'female')),
  birthplace_code text not null,
  true_solar boolean not null default false,
  zi_rule text not null default '23' check (zi_rule in ('23', '00')),
  created_at timestamptz not null default now()
);
alter table public.birth_profiles enable row level security;
create policy birth_own_read on public.birth_profiles for select to authenticated using (user_id = auth.uid());
create policy birth_own_delete on public.birth_profiles for delete to authenticated using (user_id = auth.uid());

-- ---------- 結果 ----------
create table public.readings (
  id uuid primary key default gen_random_uuid(),
  subject_key text not null,       -- 'd:<裝置雜湊>' 或 'u:<user id>'
  user_id uuid references auth.users (id) on delete cascade,
  birth_profile_id uuid references public.birth_profiles (id) on delete cascade,
  feature text not null,
  fingerprint text not null,       -- 輸入雜湊或流程 ID，用來判斷「同一結果」
  result jsonb not null,
  created_at timestamptz not null default now(),
  unique (subject_key, feature, fingerprint)
);
alter table public.readings enable row level security;
create policy readings_own_read on public.readings for select to authenticated using (user_id = auth.uid());
create policy readings_own_delete on public.readings for delete to authenticated using (user_id = auth.uid());

-- ---------- 求籤流程 ----------
create table public.qian_sessions (
  id uuid primary key default gen_random_uuid(),
  subject_key text not null,
  attempts jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open', 'done', 'abandoned')),
  reading_id uuid references public.readings (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.qian_sessions enable row level security;

-- ---------- 籤詩庫 ----------
create table public.qian_poems (
  set_code text not null,          -- 例如 guandi100
  number int not null,
  grade text not null,
  poem text not null,
  story text,
  source_citation text not null,
  plain_reading jsonb not null,    -- 原創白話，分段
  primary key (set_code, number)
);
alter table public.qian_poems enable row level security;
create policy qian_public_read on public.qian_poems for select to anon, authenticated using (true);

-- ---------- 每日運勢與文案（第二階段使用） ----------
create table public.daily_fortunes (
  date date not null,
  zodiac text not null,
  content jsonb not null,
  primary key (date, zodiac)
);
alter table public.daily_fortunes enable row level security;
create policy daily_public_read on public.daily_fortunes for select to anon, authenticated using (true);

create table public.content_pool (
  id bigint generated always as identity primary key,
  kind text not null,
  payload jsonb not null
);
alter table public.content_pool enable row level security;
create policy content_public_read on public.content_pool for select to anon, authenticated using (true);

-- ---------- 單次付費（第三階段接付款） ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  subject_key text not null,       -- 付款人：'d:<裝置雜湊>' 或 'u:<user id>'
  user_id uuid references auth.users (id),
  bucket text not null references public.quota_rules (bucket),
  amount_sen int not null check (amount_sen > 0),
  currency text not null default 'MYR',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'expired', 'cancelled', 'refunded')),
  gateway text not null,
  gateway_ref text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
alter table public.orders enable row level security;
create policy orders_own_read on public.orders for select to authenticated using (user_id = auth.uid());

create table public.payment_events (
  gateway text not null,
  event_id text not null,
  payload jsonb not null,
  signature_ok boolean not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  primary key (gateway, event_id)
);
alter table public.payment_events enable row level security;

-- 付款成功後發一張「單次券」；出結果時才用掉。一張訂單只發一張。
create table public.paid_credits (
  id uuid primary key default gen_random_uuid(),
  subject_key text not null,
  bucket text not null references public.quota_rules (bucket),
  order_id uuid not null unique references public.orders (id),
  created_at timestamptz not null default now(),
  used_at timestamptz,
  used_reading_id uuid references public.readings (id) on delete set null
);
create index paid_credits_open on public.paid_credits (subject_key, bucket) where used_at is null;
alter table public.paid_credits enable row level security;

-- =========================================================
-- 函式
-- =========================================================

create or replace function public.kl_month(p_now timestamptz) returns text
language sql immutable as $$ select to_char(p_now at time zone 'Asia/Kuala_Lumpur', 'YYYY-MM') $$;

create or replace function public.kl_period(p_period text, p_now timestamptz) returns text
language sql immutable as $$
  select to_char(p_now at time zone 'Asia/Kuala_Lumpur', case when p_period = 'day' then 'YYYY-MM-DD' else 'YYYY-MM' end)
$$;

-- 剩餘次數：免費（device 與 ip 取較小者）＋未用的單次券
create or replace function public.get_quota(
  p_feature text, p_device_hash text, p_ip_hash text, p_now timestamptz default now()
) returns table (remaining int, device_limit int, device_used int, ip_used int, credits int, price_sen int, period text, bucket text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  r quota_rules%rowtype;
  v_period text;
  v_du int; v_iu int; v_cr int;
begin
  select q.* into r from quota_rules q join feature_buckets f on f.bucket = q.bucket where f.feature = p_feature;
  if not found then raise exception 'UNKNOWN_FEATURE'; end if;
  v_period := public.kl_period(r.period, p_now);
  select coalesce((select count from usage_counters where subject_type = 'device' and subject_hash = p_device_hash and feature = r.bucket and period = v_period), 0) into v_du;
  select coalesce((select count from usage_counters where subject_type = 'ip' and subject_hash = p_ip_hash and feature = r.bucket and period = v_period), 0) into v_iu;
  select count(*)::int into v_cr from paid_credits c where c.subject_key = 'd:' || p_device_hash and c.bucket = r.bucket and c.used_at is null;
  return query select
    greatest(0, least(r.device_limit - v_du, case when p_ip_hash is null then r.device_limit else r.ip_limit - v_iu end)),
    r.device_limit, v_du, v_iu, v_cr, r.price_sen, r.period, r.bucket;
end $$;

-- 成功出結果才呼叫：原子地扣次並寫入結果。同一 fingerprint 重開不扣。
-- 先用免費次數；免費用完再用一張單次券（付費結果不佔 IP 免費額度）。
-- 都沒有時 raise 'QUOTA_DEVICE' 或 'QUOTA_IP'，整個交易回滾。
create or replace function public.consume_quota(
  p_feature text, p_device_hash text, p_ip_hash text, p_fingerprint text, p_result jsonb,
  p_now timestamptz default now()
) returns table (reading_id uuid, charged boolean)
language plpgsql security definer set search_path = public as $$
declare
  r quota_rules%rowtype;
  v_period text;
  v_subject text := 'd:' || p_device_hash;
  v_existing uuid;
  v_count int;
  v_id uuid;
  v_credit uuid;
  v_fail text;
begin
  select q.* into r from quota_rules q join feature_buckets f on f.bucket = q.bucket where f.feature = p_feature;
  if not found then raise exception 'UNKNOWN_FEATURE'; end if;
  v_period := public.kl_period(r.period, p_now);

  select id into v_existing from readings
   where subject_key = v_subject and feature = p_feature and fingerprint = p_fingerprint;
  if v_existing is not null then
    return query select v_existing, false;
    return;
  end if;

  -- 免費次數（在子交易裡試，失敗就整段回滾再看有沒有券）
  begin
    insert into usage_counters as u (subject_type, subject_hash, feature, period, count)
    values ('device', p_device_hash, r.bucket, v_period, 1)
    on conflict (subject_type, subject_hash, feature, period)
    do update set count = u.count + 1, updated_at = now()
       where u.count < r.device_limit
    returning u.count into v_count;
    if v_count is null or v_count > r.device_limit then
      raise exception 'QUOTA_DEVICE';
    end if;

    if p_ip_hash is not null then
      v_count := null;
      insert into usage_counters as u (subject_type, subject_hash, feature, period, count)
      values ('ip', p_ip_hash, r.bucket, v_period, 1)
      on conflict (subject_type, subject_hash, feature, period)
      do update set count = u.count + 1, updated_at = now()
         where u.count < r.ip_limit
      returning u.count into v_count;
      if v_count is null or v_count > r.ip_limit then
        raise exception 'QUOTA_IP';
      end if;
    end if;
  exception when raise_exception then
    v_fail := sqlerrm;
    if v_fail not in ('QUOTA_DEVICE', 'QUOTA_IP') then raise; end if;
  end;

  if v_fail is not null then
    select id into v_credit from paid_credits c
     where c.subject_key = v_subject and c.bucket = r.bucket and c.used_at is null
     order by created_at
     limit 1
     for update skip locked;
    if v_credit is null then
      raise exception '%', v_fail;
    end if;
  end if;

  insert into readings (subject_key, feature, fingerprint, result)
  values (v_subject, p_feature, p_fingerprint, p_result)
  on conflict (subject_key, feature, fingerprint) do nothing
  returning id into v_id;
  if v_id is null then
    -- 並發下另一個請求剛寫入同一結果：回滾本次扣次
    raise exception 'DUPLICATE_RESULT';
  end if;
  if v_credit is not null then
    update paid_credits set used_at = p_now, used_reading_id = v_id where id = v_credit;
  end if;
  return query select v_id, true;
end $$;

revoke all on function public.get_quota(text, text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.kl_period(text, timestamptz) from public, anon, authenticated;
revoke all on function public.consume_quota(text, text, text, text, jsonb, timestamptz) from public, anon, authenticated;
revoke all on function public.setting_int(text) from public, anon, authenticated;
grant execute on function public.get_quota(text, text, text, timestamptz) to service_role;
grant execute on function public.consume_quota(text, text, text, text, jsonb, timestamptz) to service_role;
grant execute on function public.setting_int(text) to service_role;
