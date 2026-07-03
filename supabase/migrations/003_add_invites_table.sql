-- Add invites table for employee invitations
CREATE TABLE invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('essential', 'personalized', 'executive')),
  department TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

-- HR can view invites for their company
CREATE POLICY "HR view company invites" ON invites
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = invites.company_id
    )
  );

-- HR can insert invites for their company
CREATE POLICY "HR insert company invites" ON invites
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'hr' 
      AND users.company_id = invites.company_id
    )
  );

-- Admin full access
CREATE POLICY "Admin full access on invites" ON invites
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Create indexes
CREATE INDEX idx_invites_token ON invites(token);
CREATE INDEX idx_invites_email ON invites(email);
CREATE INDEX idx_invites_company_id ON invites(company_id);
CREATE INDEX idx_invites_used ON invites(used);
CREATE INDEX idx_invites_expires_at ON invites(expires_at);
