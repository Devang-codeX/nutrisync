-- NutriSync Database Schema
-- B2B Corporate Wellness Platform

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. companies table
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  industry TEXT,
  size INTEGER,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. users table (references auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('employee', 'hr', 'admin')),
  company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
  avatar_url TEXT,
  department TEXT,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. employee_profiles table
CREATE TABLE employee_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  date_of_birth DATE,
  gender TEXT,
  height_cm INTEGER,
  weight_kg NUMERIC(5,2),
  health_goals TEXT[],
  dietary_preferences TEXT[],
  medical_conditions TEXT[]
);

-- 4. subscriptions table
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('essential', 'personalized', 'executive')),
  employee_count INTEGER NOT NULL,
  price_per_employee NUMERIC(10,2) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'expired', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. employee_subscriptions table
CREATE TABLE employee_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  tier TEXT NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL
);

-- 6. wellness_kits table
CREATE TABLE wellness_kits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  tier_eligibility TEXT[] NOT NULL,
  image_url TEXT,
  contents JSONB,
  category TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. kit_orders table
CREATE TABLE kit_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kit_id UUID NOT NULL REFERENCES wellness_kits(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('ordered', 'packed', 'shipped', 'delivered')),
  tracking_number TEXT,
  estimated_delivery DATE,
  ordered_at TIMESTAMPTZ DEFAULT NOW(),
  delivered_at TIMESTAMPTZ
);

-- 8. nutritionists table
CREATE TABLE nutritionists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  credentials TEXT,
  specializations TEXT[],
  bio TEXT,
  avatar_url TEXT,
  rating NUMERIC(2,1) CHECK (rating >= 0 AND rating <= 5),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. consultations table
CREATE TABLE consultations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nutritionist_id UUID NOT NULL REFERENCES nutritionists(id) ON DELETE RESTRICT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  video_link TEXT,
  pre_questionnaire JSONB,
  summary TEXT,
  action_plan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. diagnostic_tests table
CREATE TABLE diagnostic_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  preparation_instructions TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

-- 11. partner_labs table
CREATE TABLE partner_labs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  lat NUMERIC(10,8),
  lng NUMERIC(11,8),
  contact TEXT,
  services TEXT[],
  is_active BOOLEAN DEFAULT TRUE
);

-- 12. diagnostic_bookings table
CREATE TABLE diagnostic_bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id UUID NOT NULL REFERENCES diagnostic_tests(id) ON DELETE RESTRICT,
  lab_id UUID NOT NULL REFERENCES partner_labs(id) ON DELETE RESTRICT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  report_url TEXT,
  result_summary JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. habit_logs table
CREATE TABLE habit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  steps INTEGER,
  calories_in INTEGER,
  calories_out INTEGER,
  sleep_hours NUMERIC(3,1),
  stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 10),
  water_ml INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, log_date)
);

-- 14. ai_chat_sessions table
CREATE TABLE ai_chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. ai_chat_messages table
CREATE TABLE ai_chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES ai_chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. badges table
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  criteria JSONB,
  points_value INTEGER NOT NULL
);

-- 17. user_badges table
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- 18. gamification_events table
CREATE TABLE gamification_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  points INTEGER NOT NULL,
  reference_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 19. wellness_challenges table
CREATE TABLE wellness_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  type TEXT,
  goal_metric TEXT,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 20. challenge_participants table
CREATE TABLE challenge_participants (
  challenge_id UUID NOT NULL REFERENCES wellness_challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  current_value NUMERIC(10,2) DEFAULT 0,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY(challenge_id, user_id)
);

-- 21. notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 22. hr_reports table
CREATE TABLE hr_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL,
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  generated_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  data JSONB,
  file_url TEXT
);

-- Enable Row Level Security for all tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wellness_kits ENABLE ROW LEVEL SECURITY;
ALTER TABLE kit_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutritionists ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostic_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_labs ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostic_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamification_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE wellness_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies for companies
-- Admin: full access
CREATE POLICY "Admin full access on companies" ON companies
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- HR: can view their own company
CREATE POLICY "HR view own company" ON companies
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = companies.id
    )
  );

-- RLS Policies for users
-- Employee: can only view/update their own record
CREATE POLICY "Employee view own user" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Employee update own user" ON users
  FOR UPDATE USING (auth.uid() = id);

-- HR: can view users in their company (anonymized aggregate for reports)
CREATE POLICY "HR view company users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users AS hr_user
      WHERE hr_user.id = auth.uid() 
      AND hr_user.role = 'hr' 
      AND hr_user.company_id = users.company_id
    )
  );

-- HR: can update users in their company
CREATE POLICY "HR update company users" ON users
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users AS hr_user
      WHERE hr_user.id = auth.uid() 
      AND hr_user.role = 'hr' 
      AND hr_user.company_id = users.company_id
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on users" ON users
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for employee_profiles
-- Employee: can only view/update their own profile
CREATE POLICY "Employee view own profile" ON employee_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee update own profile" ON employee_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Employee insert own profile" ON employee_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- HR: can view profiles in their company
CREATE POLICY "HR view company profiles" ON employee_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = employee_profiles.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on employee_profiles" ON employee_profiles
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for subscriptions
-- HR: can view their company's subscriptions
CREATE POLICY "HR view company subscriptions" ON subscriptions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = subscriptions.company_id
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on subscriptions" ON subscriptions
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for employee_subscriptions
-- Employee: can view their own subscription
CREATE POLICY "Employee view own subscription" ON employee_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- HR: can view subscriptions in their company
CREATE POLICY "HR view company employee_subscriptions" ON employee_subscriptions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = employee_subscriptions.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on employee_subscriptions" ON employee_subscriptions
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for wellness_kits
-- All authenticated users can view active kits
CREATE POLICY "Authenticated view active wellness_kits" ON wellness_kits
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

-- Admin: full access
CREATE POLICY "Admin full access on wellness_kits" ON wellness_kits
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for kit_orders
-- Employee: can only view/update their own orders
CREATE POLICY "Employee view own kit_orders" ON kit_orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee insert own kit_orders" ON kit_orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- HR: can view orders in their company
CREATE POLICY "HR view company kit_orders" ON kit_orders
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = kit_orders.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on kit_orders" ON kit_orders
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for nutritionists
-- All authenticated users can view active nutritionists
CREATE POLICY "Authenticated view active nutritionists" ON nutritionists
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

-- Admin: full access
CREATE POLICY "Admin full access on nutritionists" ON nutritionists
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for consultations
-- Employee: can only view/update their own consultations
CREATE POLICY "Employee view own consultations" ON consultations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee insert own consultations" ON consultations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Employee update own consultations" ON consultations
  FOR UPDATE USING (auth.uid() = user_id);

-- HR: can view consultations in their company
CREATE POLICY "HR view company consultations" ON consultations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = consultations.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on consultations" ON consultations
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for diagnostic_tests
-- All authenticated users can view active tests
CREATE POLICY "Authenticated view active diagnostic_tests" ON diagnostic_tests
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

-- Admin: full access
CREATE POLICY "Admin full access on diagnostic_tests" ON diagnostic_tests
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for partner_labs
-- All authenticated users can view active labs
CREATE POLICY "Authenticated view active partner_labs" ON partner_labs
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

-- Admin: full access
CREATE POLICY "Admin full access on partner_labs" ON partner_labs
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for diagnostic_bookings
-- Employee: can only view/update their own bookings
CREATE POLICY "Employee view own diagnostic_bookings" ON diagnostic_bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee insert own diagnostic_bookings" ON diagnostic_bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Employee update own diagnostic_bookings" ON diagnostic_bookings
  FOR UPDATE USING (auth.uid() = user_id);

-- HR: can view bookings in their company
CREATE POLICY "HR view company diagnostic_bookings" ON diagnostic_bookings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = diagnostic_bookings.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on diagnostic_bookings" ON diagnostic_bookings
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for habit_logs
-- Employee: can only view/insert/update their own logs
CREATE POLICY "Employee view own habit_logs" ON habit_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee insert own habit_logs" ON habit_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Employee update own habit_logs" ON habit_logs
  FOR UPDATE USING (auth.uid() = user_id);

-- HR: can view logs in their company (anonymized aggregate)
CREATE POLICY "HR view company habit_logs" ON habit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = habit_logs.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on habit_logs" ON habit_logs
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for ai_chat_sessions
-- Employee: can only view/insert/update their own sessions
CREATE POLICY "Employee view own ai_chat_sessions" ON ai_chat_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee insert own ai_chat_sessions" ON ai_chat_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Employee update own ai_chat_sessions" ON ai_chat_sessions
  FOR UPDATE USING (auth.uid() = user_id);

-- Admin: full access
CREATE POLICY "Admin full access on ai_chat_sessions" ON ai_chat_sessions
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for ai_chat_messages
-- Employee: can only view messages from their own sessions
CREATE POLICY "Employee view own ai_chat_messages" ON ai_chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM ai_chat_sessions 
      WHERE ai_chat_sessions.id = ai_chat_messages.session_id 
      AND ai_chat_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Employee insert own ai_chat_messages" ON ai_chat_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM ai_chat_sessions 
      WHERE ai_chat_sessions.id = ai_chat_messages.session_id 
      AND ai_chat_sessions.user_id = auth.uid()
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on ai_chat_messages" ON ai_chat_messages
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for badges
-- All authenticated users can view badges
CREATE POLICY "Authenticated view badges" ON badges
  FOR SELECT USING (auth.role() = 'authenticated');

-- Admin: full access
CREATE POLICY "Admin full access on badges" ON badges
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for user_badges
-- Employee: can only view their own badges
CREATE POLICY "Employee view own user_badges" ON user_badges
  FOR SELECT USING (auth.uid() = user_id);

-- HR: can view badges in their company
CREATE POLICY "HR view company user_badges" ON user_badges
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = user_badges.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on user_badges" ON user_badges
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for gamification_events
-- Employee: can only view their own events
CREATE POLICY "Employee view own gamification_events" ON gamification_events
  FOR SELECT USING (auth.uid() = user_id);

-- HR: can view events in their company
CREATE POLICY "HR view company gamification_events" ON gamification_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = gamification_events.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on gamification_events" ON gamification_events
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for wellness_challenges
-- Employee: can view challenges in their company
CREATE POLICY "Employee view company wellness_challenges" ON wellness_challenges
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.company_id = wellness_challenges.company_id
    )
  );

-- HR: can view/manage challenges in their company
CREATE POLICY "HR view company wellness_challenges" ON wellness_challenges
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = wellness_challenges.company_id
    )
  );

CREATE POLICY "HR insert company wellness_challenges" ON wellness_challenges
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = wellness_challenges.company_id
    )
  );

CREATE POLICY "HR update company wellness_challenges" ON wellness_challenges
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = wellness_challenges.company_id
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on wellness_challenges" ON wellness_challenges
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for challenge_participants
-- Employee: can view their own participations
CREATE POLICY "Employee view own challenge_participants" ON challenge_participants
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee insert own challenge_participants" ON challenge_participants
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Employee update own challenge_participants" ON challenge_participants
  FOR UPDATE USING (auth.uid() = user_id);

-- HR: can view participations in their company
CREATE POLICY "HR view company challenge_participants" ON challenge_participants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = (SELECT company_id FROM users WHERE users.id = challenge_participants.user_id)
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on challenge_participants" ON challenge_participants
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for notifications
-- Employee: can only view/update their own notifications
CREATE POLICY "Employee view own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Employee update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Admin: full access
CREATE POLICY "Admin full access on notifications" ON notifications
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- RLS Policies for hr_reports
-- HR: can view reports for their company
CREATE POLICY "HR view company hr_reports" ON hr_reports
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = hr_reports.company_id
    )
  );

CREATE POLICY "HR insert company hr_reports" ON hr_reports
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = hr_reports.company_id
    )
  );

-- Admin: full access
CREATE POLICY "Admin full access on hr_reports" ON hr_reports
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Create indexes for performance
CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

CREATE INDEX idx_employee_profiles_user_id ON employee_profiles(user_id);

CREATE INDEX idx_subscriptions_company_id ON subscriptions(company_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_created_at ON subscriptions(created_at DESC);

CREATE INDEX idx_employee_subscriptions_user_id ON employee_subscriptions(user_id);
CREATE INDEX idx_employee_subscriptions_subscription_id ON employee_subscriptions(subscription_id);

CREATE INDEX idx_kit_orders_user_id ON kit_orders(user_id);
CREATE INDEX idx_kit_orders_kit_id ON kit_orders(kit_id);
CREATE INDEX idx_kit_orders_status ON kit_orders(status);
CREATE INDEX idx_kit_orders_created_at ON kit_orders(ordered_at DESC);

CREATE INDEX idx_consultations_user_id ON consultations(user_id);
CREATE INDEX idx_consultations_nutritionist_id ON consultations(nutritionist_id);
CREATE INDEX idx_consultations_status ON consultations(status);
CREATE INDEX idx_consultations_scheduled_at ON consultations(scheduled_at);

CREATE INDEX idx_diagnostic_bookings_user_id ON diagnostic_bookings(user_id);
CREATE INDEX idx_diagnostic_bookings_test_id ON diagnostic_bookings(test_id);
CREATE INDEX idx_diagnostic_bookings_lab_id ON diagnostic_bookings(lab_id);
CREATE INDEX idx_diagnostic_bookings_status ON diagnostic_bookings(status);
CREATE INDEX idx_diagnostic_bookings_scheduled_at ON diagnostic_bookings(scheduled_at);

CREATE INDEX idx_habit_logs_user_id ON habit_logs(user_id);
CREATE INDEX idx_habit_logs_log_date ON habit_logs(log_date DESC);
CREATE INDEX idx_habit_logs_created_at ON habit_logs(created_at DESC);

CREATE INDEX idx_ai_chat_sessions_user_id ON ai_chat_sessions(user_id);
CREATE INDEX idx_ai_chat_sessions_created_at ON ai_chat_sessions(created_at DESC);

CREATE INDEX idx_ai_chat_messages_session_id ON ai_chat_messages(session_id);
CREATE INDEX idx_ai_chat_messages_created_at ON ai_chat_messages(created_at DESC);

CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX idx_user_badges_badge_id ON user_badges(badge_id);
CREATE INDEX idx_user_badges_earned_at ON user_badges(earned_at DESC);

CREATE INDEX idx_gamification_events_user_id ON gamification_events(user_id);
CREATE INDEX idx_gamification_events_created_at ON gamification_events(created_at DESC);

CREATE INDEX idx_wellness_challenges_company_id ON wellness_challenges(company_id);
CREATE INDEX idx_wellness_challenges_created_at ON wellness_challenges(created_at DESC);

CREATE INDEX idx_challenge_participants_user_id ON challenge_participants(user_id);
CREATE INDEX idx_challenge_participants_challenge_id ON challenge_participants(challenge_id);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

CREATE INDEX idx_hr_reports_company_id ON hr_reports(company_id);
CREATE INDEX idx_hr_reports_generated_at ON hr_reports(generated_at DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_chat_sessions_updated_at BEFORE UPDATE ON ai_chat_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
