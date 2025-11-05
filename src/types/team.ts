export interface Team {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  plan: "free" | "pro" | "enterprise";
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;
  memberIds: string[];
  settings?: {
    defaultRole: "admin" | "member" | "viewer";
    allowInvites: boolean;
  };
}

export interface TeamMember {
  userId: string;
  teamId: string;
  role: "owner" | "admin" | "member" | "viewer";
  joinedAt: Date;
}
