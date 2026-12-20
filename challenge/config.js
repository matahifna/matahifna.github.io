/* «تحدي القراءة» — project settings. Safe to publish: nothing secret here.
   • supabaseUrl / supabaseAnonKey: the PUBLIC values from Supabase → Project Settings → API.
     The anon key is designed to be public; the database is protected by RLS and every write goes through
     the server function, which holds the secret keys (Supabase service key + Groq key) in its own secrets.
     NEVER paste the service_role key or the Groq key here.
   • While supabaseUrl is empty the challenge runs in PRACTICE MODE on this device only: the browser's own
     speech recognition scores the reading, progress stays on this device, and nothing reaches the public
     leaderboard.
   • passScore / minCoverage: the pass rule (60 / 100 and at least 85% of the text read). The server has its
     own copy in its secrets (PASS_SCORE, MIN_COVERAGE) — the server's values are the ones that count. */
window.CHALLENGE_CONFIG = {
  supabaseUrl: 'https://lxfgihgaowjafojymiyl.supabase.co',
  supabaseAnonKey: 'sb_publishable_QHS3Kp3r9rMFQckRsb1uOw_Zdhoy1iL',
  functionName: 'reading-challenge',
  passScore: 60,
  minCoverage: 0.85,
  leaderboardRefreshSeconds: 20
};
