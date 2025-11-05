import { User } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../config";
import { UserProfile } from "@/types/user";

/**
 * Creates a user profile in Firestore
 */
export async function createUserProfile(user: User): Promise<void> {
  const userRef = doc(db, "users", user.uid);

  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    return;
  }

  const userProfile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || null,
    photoURL: user.photoURL || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    onboardingCompleted: false,
    preferences: {
      theme: "system",
      notifications: true,
    },
  };

  await setDoc(userRef, userProfile);
}

/**
 * Creates a default team for a new user
 */
export async function createDefaultTeam(
  userId: string,
  userEmail: string
): Promise<string> {
  // Create a default team name from email
  const defaultTeamName = userEmail.split("@")[0] + "'s Team";
  const defaultSlug = userEmail
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  const newTeam = {
    name: defaultTeamName,
    slug: defaultSlug,
    plan: "free" as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ownerId: userId,
    memberIds: [userId],
    settings: {
      defaultRole: "member" as const,
      allowInvites: true,
    },
  };

  const teamRef = await addDoc(collection(db, "teams"), newTeam);

  // Add team member record
  await addDoc(collection(db, "teamMembers"), {
    userId,
    teamId: teamRef.id,
    role: "owner",
    joinedAt: serverTimestamp(),
  });

  // Set as active team in user's profile
  await setDoc(
    doc(db, "users", userId),
    {
      activeTeamId: teamRef.id,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return teamRef.id;
}

/**
 * Gets a user profile from Firestore
 */
export async function getUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    return null;
  }

  const data = userSnap.data();
  return {
    ...data,
    createdAt: data.createdAt?.toDate(),
    updatedAt: data.updatedAt?.toDate(),
  } as UserProfile;
}
