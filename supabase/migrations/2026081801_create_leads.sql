create table public.leads (
  id bigint generated always as identity primary key,
  full_name text not null,
  phone text not null,
  interest text not null default 'Tư vấn tổng quan',
  consent boolean not null,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  created_at timestamptz not null default now(),

  constraint leads_full_name_format_check check (
    full_name = btrim(full_name)
    and char_length(full_name) between 2 and 100
    and full_name !~ '[[:cntrl:]]'
  ),
  constraint leads_phone_format_check check (
    phone ~ '^[+]84([35789][0-9]{8}|2[0-9]{8,9})$'
  ),
  constraint leads_interest_format_check check (
    interest = btrim(interest)
    and char_length(interest) between 2 and 80
    and interest !~ '[[:cntrl:]]'
  ),
  constraint leads_consent_required_check check (consent),
  constraint leads_utm_source_format_check check (
    utm_source is null
    or (
      char_length(utm_source) between 1 and 120
      and utm_source !~ '[[:cntrl:]]'
    )
  ),
  constraint leads_utm_medium_format_check check (
    utm_medium is null
    or (
      char_length(utm_medium) between 1 and 120
      and utm_medium !~ '[[:cntrl:]]'
    )
  ),
  constraint leads_utm_campaign_format_check check (
    utm_campaign is null
    or (
      char_length(utm_campaign) between 1 and 200
      and utm_campaign !~ '[[:cntrl:]]'
    )
  ),
  constraint leads_utm_term_format_check check (
    utm_term is null
    or (
      char_length(utm_term) between 1 and 250
      and utm_term !~ '[[:cntrl:]]'
    )
  ),
  constraint leads_utm_content_format_check check (
    utm_content is null
    or (
      char_length(utm_content) between 1 and 250
      and utm_content !~ '[[:cntrl:]]'
    )
  )
);

comment on table public.leads is
  'Thông tin khách hàng yêu cầu tư vấn Bcons Central Park; không mở quyền đọc cho client công khai.';
comment on column public.leads.full_name is 'Họ tên khách hàng đã được chuẩn hóa.';
comment on column public.leads.phone is 'Số điện thoại Việt Nam ở định dạng +84.';
comment on column public.leads.interest is 'Nhu cầu hoặc nội dung khách hàng quan tâm.';
comment on column public.leads.consent is 'Xác nhận khách hàng đồng ý được liên hệ.';
comment on column public.leads.created_at is 'Thời điểm hệ thống tiếp nhận liên hệ.';

create index leads_created_at_idx on public.leads (created_at desc);

alter table public.leads enable row level security;

revoke all privileges on table public.leads from public;
revoke all privileges on table public.leads from anon, authenticated;
revoke all privileges on sequence public.leads_id_seq from public;
revoke all privileges on sequence public.leads_id_seq from anon, authenticated;

grant insert on table public.leads to anon, authenticated;
grant usage on sequence public.leads_id_seq to anon, authenticated;

create policy "anon_and_authenticated_can_insert_leads"
on public.leads
as permissive
for insert
to anon, authenticated
with check (consent);
