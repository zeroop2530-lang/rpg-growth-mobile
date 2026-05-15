-- 001_initial_schema.sql
-- PixelQuest RPG Growth Tracker

-- ── Profiles (extends auth.users) ──
CREATE TABLE profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username   TEXT NOT NULL DEFAULT '',
  class_name TEXT NOT NULL DEFAULT 'Teacher',
  level      INT  NOT NULL DEFAULT 1,
  xp         INT  NOT NULL DEFAULT 0,
  hp         INT  NOT NULL DEFAULT 100,
  max_hp     INT  NOT NULL DEFAULT 100,
  sprite_cfg JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their profile" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'username', ''));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── Career Events ──
CREATE TABLE career_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT DEFAULT '',
  event_date  DATE NOT NULL,
  event_type  TEXT NOT NULL DEFAULT 'milestone',
  icon        TEXT DEFAULT '📅',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_career_events_user_date ON career_events(user_id, event_date);

ALTER TABLE career_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their career events" ON career_events
  FOR ALL USING (auth.uid() = user_id);

-- ── Habits ──
CREATE TABLE habits (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  description     TEXT DEFAULT '',
  category        TEXT NOT NULL DEFAULT 'daily',
  color           TEXT DEFAULT '#4ade80',
  icon            TEXT DEFAULT '⭐',
  xp_reward       INT  NOT NULL DEFAULT 10,
  streak_bonus    INT  NOT NULL DEFAULT 5,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  healthkit_label TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their habits" ON habits
  FOR ALL USING (auth.uid() = user_id);

-- ── Habit Logs ──
CREATE TABLE habit_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id        UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  completed_date  DATE NOT NULL,
  completed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  note            TEXT DEFAULT ''
);
CREATE UNIQUE INDEX idx_habit_logs_unique ON habit_logs(habit_id, user_id, completed_date);

ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their habit logs" ON habit_logs
  FOR ALL USING (auth.uid() = user_id);

-- ── Journal Entries ──
CREATE TABLE journal_entries (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  title      TEXT NOT NULL DEFAULT '',
  content    TEXT NOT NULL DEFAULT '',
  mood       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_journal_user_date ON journal_entries(user_id, entry_date);

ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their journal entries" ON journal_entries
  FOR ALL USING (auth.uid() = user_id);

-- ── Reminders / Quests ──
CREATE TABLE reminders (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT DEFAULT '',
  due_date     TIMESTAMPTZ,
  priority     TEXT NOT NULL DEFAULT 'medium',
  is_completed BOOLEAN NOT NULL DEFAULT false,
  quest_type   TEXT NOT NULL DEFAULT 'reminder',
  xp_reward    INT NOT NULL DEFAULT 15,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their reminders" ON reminders
  FOR ALL USING (auth.uid() = user_id);

-- ── Inventory Items ──
CREATE TABLE inventory_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  description   TEXT DEFAULT '',
  category      TEXT NOT NULL DEFAULT 'other',
  rarity        TEXT NOT NULL DEFAULT 'common',
  is_equipped   BOOLEAN NOT NULL DEFAULT false,
  icon          TEXT DEFAULT '📦',
  quantity      INT NOT NULL DEFAULT 1,
  acquired_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their inventory items" ON inventory_items
  FOR ALL USING (auth.uid() = user_id);

-- ── Side Quest Templates (seed data) ──
CREATE TABLE side_quest_templates (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  category    TEXT NOT NULL DEFAULT 'general',
  xp_reward   INT NOT NULL DEFAULT 15,
  difficulty  TEXT NOT NULL DEFAULT 'easy'
);

ALTER TABLE side_quest_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Quest templates readable by all authenticated" ON side_quest_templates
  FOR SELECT USING (auth.role() = 'authenticated');

-- Seed quest templates
INSERT INTO side_quest_templates (title, description, category, xp_reward, difficulty) VALUES
  ('画一只你最喜欢的动物', '用任何工具画下它，享受5分钟的创作时光。', 'art', 20, 'easy'),
  ('整理一个抽屉', '选一个抽屉，把它整理干净。只需要5分钟！', 'life', 15, 'easy'),
  ('喝3杯水', '今天多喝点水，对身体好。', 'health', 10, 'easy'),
  ('写一首俳句', '写一首关于教学或生活的三行俳句。', 'creative', 20, 'medium'),
  ('散步15分钟', '出门走走，呼吸新鲜空气。', 'health', 15, 'easy'),
  ('给家人/朋友发一条问候', '联系一个很久没聊的人，问声好。', 'social', 10, 'easy'),
  ('读10页书', '拿起书架上的那本书，读10页。', 'learning', 20, 'medium'),
  ('做5分钟拉伸', '站起来，伸展一下身体。', 'health', 10, 'easy'),
  ('写3件感恩的事', '写下今天让你感恩的3件事。', 'mental', 15, 'easy'),
  ('清理手机桌面', '整理手机App图标，删除不再用的。', 'life', 10, 'easy'),
  ('学一个英语单词', '查一个不会的单词，记住它。', 'learning', 10, 'easy'),
  ('做一件家务', '扫个地、擦个桌子、洗个碗，任选其一。', 'life', 15, 'easy'),
  ('拍一张窗外的照片', '用手机拍下此刻窗外的风景。', 'creative', 10, 'easy'),
  ('写明天的待办清单', '列出明天最重要的3件事。', 'life', 10, 'easy'),
  ('尝试一个新的配色方案', '作为美术老师，试试一组新的颜色搭配吧。', 'art', 25, 'hard');
