-- Create enum for debate status
CREATE TYPE debate_status AS ENUM ('waiting', 'active', 'completed');

-- Create enum for debate format
CREATE TYPE debate_format AS ENUM ('one_on_one', 'team');

-- Create enum for debate limitation
CREATE TYPE debate_limitation AS ENUM ('time_limited', 'argument_limited');

-- Create enum for participant side
CREATE TYPE participant_side AS ENUM ('side_a', 'side_b', 'observer');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create debates table
CREATE TABLE public.debates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic TEXT NOT NULL,
  description TEXT,
  format debate_format NOT NULL DEFAULT 'one_on_one',
  limitation debate_limitation NOT NULL DEFAULT 'argument_limited',
  time_limit_minutes INTEGER,
  argument_limit INTEGER DEFAULT 5,
  status debate_status NOT NULL DEFAULT 'waiting',
  created_by UUID REFERENCES public.profiles(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Create debate_participants table
CREATE TABLE public.debate_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  debate_id UUID REFERENCES public.debates(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  side participant_side NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(debate_id, user_id)
);

-- Create arguments table
CREATE TABLE public.arguments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  debate_id UUID REFERENCES public.debates(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  side participant_side NOT NULL,
  content TEXT NOT NULL,
  round_number INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create ai_judgments table
CREATE TABLE public.ai_judgments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  debate_id UUID REFERENCES public.debates(id) ON DELETE CASCADE NOT NULL,
  side_a_score INTEGER NOT NULL CHECK (side_a_score >= 0 AND side_a_score <= 100),
  side_b_score INTEGER NOT NULL CHECK (side_b_score >= 0 AND side_b_score <= 100),
  winner participant_side,
  justification TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(debate_id)
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.debates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.debate_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arguments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_judgments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for debates
CREATE POLICY "Debates are viewable by everyone"
  ON public.debates FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create debates"
  ON public.debates FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Debate creators can update their debates"
  ON public.debates FOR UPDATE
  USING (auth.uid() = created_by);

-- RLS Policies for debate_participants
CREATE POLICY "Participants are viewable by everyone"
  ON public.debate_participants FOR SELECT
  USING (true);

CREATE POLICY "Users can join debates"
  ON public.debate_participants FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave debates"
  ON public.debate_participants FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for arguments
CREATE POLICY "Arguments are viewable by everyone"
  ON public.arguments FOR SELECT
  USING (true);

CREATE POLICY "Participants can post arguments"
  ON public.arguments FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.debate_participants
      WHERE debate_id = arguments.debate_id
      AND user_id = auth.uid()
      AND side IN ('side_a', 'side_b')
    )
  );

-- RLS Policies for ai_judgments
CREATE POLICY "AI judgments are viewable by everyone"
  ON public.ai_judgments FOR SELECT
  USING (true);

-- Only the system/edge functions can insert judgments (handled by service role)

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Enable realtime for debates and arguments
ALTER PUBLICATION supabase_realtime ADD TABLE public.debates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.arguments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_judgments;