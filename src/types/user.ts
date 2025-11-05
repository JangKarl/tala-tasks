export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Date;
  updatedAt: Date;
  activeTeamId?: string;
  onboardingCompleted: boolean;
  preferences: {
    theme: "light" | "dark" | "system";
    notifications: boolean;
  };
}
