export type DevotionalPlanDay = {
  day: number;
  title: string;
  verse: string;
  reference: string;
  reflection: string;
  question: string;
  prayer: string;
  practice: string;
};

export type DevotionalPlan = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tone: "primary" | "accent" | "success";
  icon: string;
  author?: { slug: string; displayName: string } | null;
  days: DevotionalPlanDay[];
};

export type DevotionalAuthorPlan = {
  id: string;
  title: string;
  subtitle: string;
  dayCount: number;
};

export type DevotionalAuthorPage = {
  slug: string;
  displayName: string;
  bio: string;
  devotionalCount: number;
  followerCount: number;
  isFollowing: boolean;
  isSelf: boolean;
  plans: DevotionalAuthorPlan[];
};

export type DevotionalPlanDayTitle = Pick<DevotionalPlanDay, "day" | "title">;

export type DevotionalPlanSummary = Omit<DevotionalPlan, "days"> & {
  dayCount: number;
  dayTitles: DevotionalPlanDayTitle[];
};

export type DevotionalPlanEnrollment = {
  planId: string;
  startedAt: string;
  completedDays: number[];
};

export type DevotionalPlanProgress = Record<string, DevotionalPlanEnrollment>;
