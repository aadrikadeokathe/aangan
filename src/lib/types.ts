export type TimeOfDay = 'morning' | 'daytime' | 'evening' | 'anytime';

export interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: boolean; // top 3 daily priority
  date: string; // YYYY-MM-DD
  bucket: TimeOfDay;
  tag?: 'Personal' | 'Hive' | 'Create' | 'Work' | 'Home' | 'Wellness';
  notes?: string;
}

export interface HabitItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: 'water' | 'eat' | 'clean' | 'book' | 'move' | 'skincare' | 'sun' | 'heart' | 'sleep';
  color: 'sage' | 'blush' | 'butter' | 'lilac' | 'sky' | 'peach';
  target: number;
  current: number;
  unit: string; // e.g., "glasses", "min", "steps", "items"
  lastUpdatedDate: string; // resets current smoothly on a new day
}

export interface TimelineBlock {
  id: string;
  date: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  title: string;
  subtitle?: string;
  done: boolean;
  icon: 'sun' | 'coffee' | 'sparkles' | 'laptop' | 'camera' | 'moon' | 'heart' | 'book';
  color: 'butter' | 'sage' | 'blush' | 'lilac' | 'sky' | 'peach';
}

export type RitualCategory =
  | 'Morning rituals'
  | 'Mantras & listening'
  | 'Prayer & devotion'
  | 'Evening rituals'
  | 'Personal habits'
  | 'Weekly practices';

export interface Ritual {
  id: string;
  name: string;
  description: string;
  category: RitualCategory;
  frequency: 'Daily' | 'Weekly' | 'As felt';
  duration: string;
  preferredTime?: string;
  link?: string;
  completedDates: string[]; // gentle log, never punitive
}

export type MoodLevel = 1 | 2 | 3 | 4 | 5; // 1 Low .. 5 Great
export type EnergyLevel = 1 | 2 | 3 | 4 | 5; // 1 Drained .. 5 Charged

export interface MoodCheckIn {
  date: string;
  mood: MoodLevel;
  energy: EnergyLevel;
  note?: string;
}

export type JournalSection =
  | 'Daily journal'
  | 'Gratitude'
  | "What I'm feeling"
  | 'Things I want to remember'
  | 'Letters I never sent'
  | 'Memories of Dad'
  | 'Dreams & future plans';

export interface JournalEntry {
  id: string;
  title: string;
  body: string;
  section: JournalSection;
  prompt?: string;
  mood?: MoodLevel;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface RantEntry {
  id: string;
  body: string;
  tags: string[];
  released: boolean; // true if user clicked "Let it go" (still optional to archive)
  createdAt: string;
  date: string;
}

export interface WeeklyReflection {
  id: string;
  weekLabel: string; // e.g., "Week of Jan 1, 2027"
  type: 'weekly' | 'monthly';
  accomplished: string;
  avoided: string;
  enjoyed: string;
  learned: string;
  nextAttention: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'Food & Cafés'
  | 'Travel & Metro'
  | 'Skincare & Wellness'
  | 'Shopping'
  | 'Rent & Home'
  | 'Subscriptions'
  | 'Hive & Tools'
  | 'Content & Shoot'
  | 'Salary'
  | 'Brand Collab'
  | 'Other';

export interface Transaction {
  id: string;
  title: string;
  amount: number; // positive INR
  type: 'expense' | 'income';
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDay: number; // 1-31
  paidMonths: string[]; // YYYY-MM
  category: ExpenseCategory;
}

export interface BudgetConfig {
  monthlyBudget: number;
  monthlyIncomeGoal: number;
  currency: '₹';
}

export type ContentPlatform = 'Instagram' | 'LinkedIn';
export type ContentFormat =
  | 'Talking head'
  | 'GRWM'
  | 'Voiceover'
  | 'Vlog'
  | 'Carousel'
  | 'Text post';
export type ContentStatus =
  | 'Idea'
  | 'Briefed'
  | 'Scripted'
  | 'Filmed'
  | 'Edited'
  | 'Scheduled'
  | 'Published';

export interface ContentIdea {
  id: string;
  title: string;
  platform: ContentPlatform;
  pillar: string;
  format: ContentFormat;
  status: ContentStatus;
  priority: 'Low' | 'Medium' | 'High';
  objective?: string;
  brief?: string;
  hook?: string;
  script?: string;
  caption?: string;
  shotList?: string;
  coverIdea?: string;
  hashtags?: string;
  scheduledDate?: string; // YYYY-MM-DD
  publishedUrl?: string;
  metrics?: {
    views: number;
    reach: number;
    likes: number;
    comments: number;
    saves: number;
    shares: number;
    followersGained: number;
  };
}

export type CollabStatus = 'To contact' | 'Contacted' | 'Replied' | 'Gifted' | 'Paid';

export interface BrandCollab {
  id: string;
  business: string;
  industry: string;
  location: string;
  contact: string;
  status: CollabStatus;
  collabType: 'Reel' | 'Story' | 'Event' | 'Carousel' | 'UGC';
  fee: number;
  outreachDate?: string;
  deliverables?: string;
  notes?: string;
}

export type HiveLane = 'Now' | 'Next' | 'Later';
export type HiveBoardStatus = 'Backlog' | 'To-do' | 'In progress' | 'Done';

export interface HiveTask {
  id: string;
  title: string;
  status: HiveBoardStatus;
  lane: HiveLane;
  notes?: string;
}

export interface HiveExperiment {
  id: string;
  assumption: string;
  method: string;
  result: string;
  status: 'Active' | 'Validated' | 'Parked';
}

export interface HiveMilestone {
  id: string;
  title: string;
  target: string;
  done: boolean;
}

export interface HiveNote {
  id: string;
  title: string;
  body: string;
  kind: 'Founder note' | 'Customer interview' | 'Weekly check-in';
  date: string;
}

export interface HiveWorkspace {
  vision: string;
  problem: string;
  targetUsers: string;
  tasks: HiveTask[];
  experiments: HiveExperiment[];
  milestones: HiveMilestone[];
  notes: HiveNote[];
}

export type FastFoodTag = 'Fast food' | 'Order in' | 'Street food' | 'Sweets' | 'Café';

export interface FastFoodLog {
  id: string;
  label: string;
  tag: FastFoodTag;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface UserProfile {
  name: string;
  tagline: string;
  city: string;
}

export interface AppState {
  version: number;
  profile: UserProfile;
  tasks: Task[];
  habits: HabitItem[];
  fastFoodLogs?: FastFoodLog[];
  fastFoodWeeklyLimit?: number;
  timeline: TimelineBlock[];
  rituals: Ritual[];
  checkIns: Record<string, MoodCheckIn>; // keyed by YYYY-MM-DD
  journal: JournalEntry[];
  rants: RantEntry[];
  reflections: WeeklyReflection[];
  transactions: Transaction[];
  bills: Bill[];
  budget: BudgetConfig;
  content: ContentIdea[];
  collabs: BrandCollab[];
  hive: HiveWorkspace;
}
