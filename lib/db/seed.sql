CREATE TABLE users (
  id serial PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE profiles (
  id serial PRIMARY KEY,
  user_id integer NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Musician',
  bio text,
  location text,
  instruments text[] NOT NULL DEFAULT '{}',
  genres text[] NOT NULL DEFAULT '{}',
  avatar_url text,
  hourly_rate integer,
  is_available_for_hire boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE availability_slots (
  id serial PRIMARY KEY,
  date date NOT NULL,
  start_time text NOT NULL,
  end_time text NOT NULL,
  status text NOT NULL DEFAULT 'available',
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE bands (
  id serial PRIMARY KEY,
  owner_id integer NOT NULL REFERENCES users(id),
  name text NOT NULL,
  genre text,
  description text,
  avatar_url text,
  invite_code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE band_members (
  id serial PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  instrument text,
  role text NOT NULL DEFAULT 'member',
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(band_id, user_id)
);

CREATE TABLE band_events (
  id serial PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  location text,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  event_type text NOT NULL DEFAULT 'rehearsal',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE jobs (
  id serial PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
  venue_name text NOT NULL,
  venue_address text,
  pic_name text,
  pic_phone text,
  date date NOT NULL,
  start_time text NOT NULL,
  end_time text NOT NULL,
  event_type text NOT NULL DEFAULT 'reguler',
  dresscode text,
  fee numeric(12,2) NOT NULL DEFAULT 0,
  dp numeric(12,2) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE job_participants (
  id serial PRIMARY KEY,
  job_id integer NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_session_player boolean NOT NULL DEFAULT false,
  access_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE job_budgets (
  id serial PRIMARY KEY,
  job_id integer NOT NULL UNIQUE REFERENCES jobs(id) ON DELETE CASCADE,
  expenses numeric(12,2) NOT NULL DEFAULT 0,
  kas_percentage numeric(5,2) NOT NULL DEFAULT 0
);

CREATE TABLE job_earnings (
  id serial PRIMARY KEY,
  job_id integer NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL,
  source_type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE gigs (
  id serial PRIMARY KEY,
  title text NOT NULL,
  description text,
  gig_type text NOT NULL DEFAULT 'session',
  venue text NOT NULL,
  city text NOT NULL,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'open',
  pay_amount numeric(10,2) NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  instruments_needed text[] NOT NULL DEFAULT '{}',
  escrow_held boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE gig_applications (
  id serial PRIMARY KEY,
  gig_id integer NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
  applicant_name text NOT NULL,
  message text,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE private_events (
  id serial PRIMARY KEY,
  title text NOT NULL,
  note text,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  visibility text NOT NULL DEFAULT 'busy',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE song_catalog_entries (
  id serial PRIMARY KEY,
  title text NOT NULL,
  artist text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE songs (
  id serial PRIMARY KEY,
  owner_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  catalog_id integer REFERENCES song_catalog_entries(id),
  title text NOT NULL,
  artist text,
  key text,
  tempo integer,
  time_signature text,
  tags text[] NOT NULL DEFAULT '{}',
  content text NOT NULL DEFAULT '',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE setlists (
  id serial PRIMARY KEY,
  job_id integer NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  is_favorite boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE setlist_songs (
  id serial PRIMARY KEY,
  setlist_id integer NOT NULL REFERENCES setlists(id) ON DELETE CASCADE,
  song_id integer NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  play_count integer NOT NULL DEFAULT 0
);

CREATE TABLE live_sessions (
  id serial PRIMARY KEY,
  job_id integer NOT NULL UNIQUE REFERENCES jobs(id) ON DELETE CASCADE,
  active_song_index integer NOT NULL DEFAULT 0,
  captain_user_id integer NOT NULL REFERENCES users(id),
  status text NOT NULL DEFAULT 'backstage',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE chat_messages (
  id serial PRIMARY KEY,
  job_id integer REFERENCES jobs(id) ON DELETE CASCADE,
  band_id integer REFERENCES bands(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE venues (
  id serial PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
  name text NOT NULL,
  address text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE activity_logs (
  id serial PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
  job_id integer REFERENCES jobs(id) ON DELETE CASCADE,
  user_id integer REFERENCES users(id),
  action text NOT NULL,
  actor_name text NOT NULL,
  entity_type text NOT NULL,
  entity_id integer,
  entity_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
