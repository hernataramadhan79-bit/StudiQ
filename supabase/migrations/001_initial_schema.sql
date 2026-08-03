-- StudiQ Database Schema with RLS
-- Migration: 001_initial_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (references auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'premium')),
  subscription_start TIMESTAMPTZ,
  subscription_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat sessions
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('user', 'assistant')) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('draft', 'material')) NOT NULL,
  original_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  extracted_text TEXT,
  page_count INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feedback results
CREATE TABLE feedback_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  feedback_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- References
CREATE TABLE references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  source_data JSONB NOT NULL,
  summary TEXT,
  citations JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Flashcards
CREATE TABLE flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  order_idx INT NOT NULL,
  is_ai_generated BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usage counters
CREATE TABLE usage_counters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  feature TEXT CHECK (feature IN ('brainstorm', 'feedback', 'search', 'summarize')) NOT NULL,
  count INT DEFAULT 0,
  period_start DATE NOT NULL,
  UNIQUE (user_id, feature, period_start)
);

-- API Key Pool
CREATE TABLE api_key_pool (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT CHECK (provider IN ('gemini', 'openrouter')) NOT NULL,
  key_id TEXT NOT NULL,
  api_key TEXT NOT NULL,
  requests_today INT DEFAULT 0,
  reset_at TIMESTAMPTZ NOT NULL,
  status TEXT CHECK (status IN ('active', 'exhausted')) DEFAULT 'active',
  model_tier TEXT CHECK (model_tier IN ('light', 'heavy')) NOT NULL,
  priority INT DEFAULT 0
);

-- Indexes
CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX idx_chat_sessions_updated_at ON chat_sessions(updated_at DESC);
CREATE INDEX idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_type ON documents(type);
CREATE INDEX idx_feedback_results_document_id ON feedback_results(document_id);
CREATE INDEX idx_references_user_id ON references(user_id);
CREATE INDEX idx_flashcards_document_id ON flashcards(document_id);
CREATE INDEX idx_usage_counters_user_feature_period ON usage_counters(user_id, feature, period_start);
CREATE INDEX idx_api_key_pool_provider_status ON api_key_pool(provider, status);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE references ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_counters ENABLE ROW LEVEL SECURITY;
-- api_key_pool is admin-only, no user access

-- RLS Policies

-- Users: users can only see/update their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own data" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Chat sessions
CREATE POLICY "Users can view own sessions" ON chat_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own sessions" ON chat_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON chat_sessions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions" ON chat_sessions
  FOR DELETE USING (auth.uid() = user_id);

-- Chat messages
CREATE POLICY "Users can view messages in own sessions" ON chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM chat_sessions
      WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages in own sessions" ON chat_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM chat_sessions
      WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = auth.uid()
    )
  );

-- Documents
CREATE POLICY "Users can view own documents" ON documents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own documents" ON documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents" ON documents
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents" ON documents
  FOR DELETE USING (auth.uid() = user_id);

-- Feedback results
CREATE POLICY "Users can view feedback for own documents" ON feedback_results
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = feedback_results.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create feedback for own documents" ON feedback_results
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = feedback_results.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- References
CREATE POLICY "Users can view own references" ON references
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own references" ON references
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own references" ON references
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own references" ON references
  FOR DELETE USING (auth.uid() = user_id);

-- Flashcards
CREATE POLICY "Users can view flashcards for own documents" ON flashcards
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = flashcards.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create flashcards for own documents" ON flashcards
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = flashcards.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own flashcards" ON flashcards
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = flashcards.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own flashcards" ON flashcards
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = flashcards.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- Usage counters
CREATE POLICY "Users can view own usage" ON usage_counters
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own usage" ON usage_counters
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can upsert own usage" ON usage_counters
  FOR UPDATE USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_chat_sessions_updated_at
  BEFORE UPDATE ON chat_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Storage bucket for documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('documents', 'documents', false, 10485760, ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'])
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Users can upload own documents" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view own documents" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own documents" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Function to increment usage counter (upsert)
CREATE OR REPLACE FUNCTION increment_usage(
  p_user_id UUID,
  p_feature TEXT,
  p_period_start DATE
) RETURNS VOID AS $$
BEGIN
  INSERT INTO usage_counters (user_id, feature, period_start, count)
  VALUES (p_user_id, p_feature, p_period_start, 1)
  ON CONFLICT (user_id, feature, period_start)
  DO UPDATE SET count = usage_counters.count + 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to delete user account and all related data (cascade)
CREATE OR REPLACE FUNCTION delete_user_account(p_user_id UUID) RETURNS VOID AS $$
BEGIN
  -- Delete in order due to foreign keys
  DELETE FROM flashcards WHERE document_id IN (SELECT id FROM documents WHERE user_id = p_user_id);
  DELETE FROM feedback_results WHERE document_id IN (SELECT id FROM documents WHERE user_id = p_user_id);
  DELETE FROM documents WHERE user_id = p_user_id;
  DELETE FROM chat_messages WHERE session_id IN (SELECT id FROM chat_sessions WHERE user_id = p_user_id);
  DELETE FROM chat_sessions WHERE user_id = p_user_id;
  DELETE FROM references WHERE user_id = p_user_id;
  DELETE FROM usage_counters WHERE user_id = p_user_id;
  DELETE FROM users WHERE id = p_user_id;
  -- Auth user deletion handled by Supabase Auth admin API
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;