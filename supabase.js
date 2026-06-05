const SUPABASE_URL = "https://tbhjvcrwljwwncvvndmm.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaGp2Y3J3bGp3d25jdnZuZG1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxOTgxODYsImV4cCI6MjA5NDc3NDE4Nn0.LtXD7LdPHVbx7jT-Kz-7c4Y0Um1tTjeEotqjqKK5N4s";

const client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);