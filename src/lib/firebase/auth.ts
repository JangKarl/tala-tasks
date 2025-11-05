import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "./config";
import { createUserProfile, createDefaultTeam } from "./firestore";

export async function signUp(email: string, password: string): Promise<User> {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  // Create user profile in Firestore
  await createUserProfile(userCredential.user);

  // Create default team for the user
  await createDefaultTeam(userCredential.user.uid, userCredential.user.email!);

  return userCredential.user;
}

export async function signIn(email: string, password: string): Promise<User> {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
  return userCredential.user;
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  const userCredential = await signInWithPopup(auth, provider);

  // Create user profile if it doesn't exist
  await createUserProfile(userCredential.user);

  // Check if user has a team, if not create one
  const { getUserProfile } = await import("./firestore");
  const profile = await getUserProfile(userCredential.user.uid);

  if (!profile?.activeTeamId) {
    await createDefaultTeam(
      userCredential.user.uid,
      userCredential.user.email!
    );
  }

  return userCredential.user;
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export function getCurrentUser(): Promise<User | null> {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      reject
    );
  });
}
