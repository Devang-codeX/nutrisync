-- Auth Trigger: Auto-insert user into public.users table on signup
-- This trigger runs when a new user is created in auth.users

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
  user_company_id UUID;
BEGIN
  -- Extract role from raw_user_meta_data, default to 'employee' if not provided
  user_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'employee');
  
  -- Extract company_id from raw_user_meta_data if provided (for admin/HR)
  user_company_id := (NEW.raw_user_meta_data ->> 'company_id')::UUID;
  
  -- Insert into public.users table
  INSERT INTO public.users (
    id,
    email,
    full_name,
    role,
    company_id,
    avatar_url,
    department,
    onboarding_completed
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    user_role,
    user_company_id,
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.raw_user_meta_data ->> 'department',
    FALSE
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to handle user deletion
CREATE OR REPLACE FUNCTION public.handle_user_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- User deletion is handled by ON DELETE CASCADE in the users table
  -- This function can be used for additional cleanup if needed
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.users for delete
DROP TRIGGER IF EXISTS on_auth_user_deleted ON auth.users;
CREATE TRIGGER on_auth_user_deleted
  AFTER DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_delete();
