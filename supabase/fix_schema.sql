-- ════════════════════════════════════════════════════════════════
-- SUPABASE MIGRATION: ADD CONVERSATION_ID AND SUMMARIES TABLE
-- Fixes: "Could not find column conversation_id in schema cache"
-- ════════════════════════════════════════════════════════════════

-- 1. Add conversation_id to messages
-- This allows the Tutor system to track separate conversations per student 
-- without strictly creating a new 'chat' record in the UI schema.
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS conversation_id TEXT;

-- 2. Make chat_id optional
-- In the standard schema, chat_id is NOT NULL. For the Tutor API, 
-- we might not have a formal UI chat record, so we make it optional.
ALTER TABLE public.messages ALTER COLUMN chat_id DROP NOT NULL;

-- 3. Create summaries table
-- Used by chatHistory.ts for long-term memory compression.
CREATE TABLE IF NOT EXISTS public.summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id TEXT UNIQUE NOT NULL,
    summary TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ
);

-- 4. Enable RLS on summaries (Simple policy: if you have the convo ID, you can see the summary)
-- Better: Add student_id/user_id for stricter security if needed later.
ALTER TABLE public.summaries ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow all access to summaries' AND tablename = 'summaries') THEN
        CREATE POLICY "Allow all access to summaries" ON public.summaries FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

-- 5. Optimization: Index for fast history lookups
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);

-- 6. RELOAD SCHEMA CACHE
-- This is the most important part for fixing the PGRST204 error.
NOTIFY pgrst, 'reload schema';
