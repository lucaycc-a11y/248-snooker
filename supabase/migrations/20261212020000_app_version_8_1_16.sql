-- Maintenance test bookings sync to the door controller.
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS door_visible boolean NOT NULL DEFAULT false;

CREATE OR REPLACE VIEW public.door_bookings_v AS
 SELECT b.id AS booking_id, b.human_code, b.member_code, b.table_number, b.date, b.start_time, b.end_time, b.duration_hours,
    t.start_at, t.end_at, b.status,
    (COALESCE(b.is_test, false) AND NOT b.door_visible) AS is_test,
    b.updated_at
   FROM bookings b
     CROSS JOIN LATERAL ( SELECT ((b.date + b.start_time) AT TIME ZONE 'Asia/Hong_Kong'::text) AS start_at,
            (((b.date + b.end_time) + CASE WHEN (b.end_time <= b.start_time) THEN '1 day'::interval ELSE '00:00:00'::interval END) AT TIME ZONE 'Asia/Hong_Kong'::text) AS end_at) t;

INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.16', '2099-01-14T00:00:00Z', ARRAY[]::text[], ARRAY['管理員維修測試預約會同步到門禁系統']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
