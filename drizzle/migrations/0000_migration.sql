CREATE TABLE public.case_review_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  us_state text NOT NULL DEFAULT '',
  contact_for text NOT NULL DEFAULT 'myself',
  diagnosis text NOT NULL DEFAULT 'unsure',
  talc_history text NOT NULL DEFAULT '',
  flagged_as_bot boolean NOT NULL DEFAULT false
);
CREATE INDEX case_review_requests_created_at_idx ON public.case_review_requests (created_at DESC);
GRANT ALL ON public.case_review_requests TO service_role;
ALTER TABLE public.case_review_requests ENABLE ROW LEVEL SECURITY;
-- No policies: visitors cannot read, change or delete requests; only server code with the service role writes them.