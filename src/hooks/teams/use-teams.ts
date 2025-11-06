import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  setDoc,
} from "firebase/firestore";

import { Team } from "@/types/team";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/config";

export function useTeams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setTeams([]);
      setLoading(false);
      return;
    }

    // Query teams where user is a member
    const teamsQuery = query(
      collection(db, "teams"),
      where("memberIds", "array-contains", user.uid)
    );

    const unsubscribe = onSnapshot(teamsQuery, (snapshot) => {
      const teamsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Team[];

      setTeams(teamsData);

      // Get active team from user profile first, then localStorage, then first team
      const storedTeamId = localStorage.getItem("activeTeamId");
      const validStoredTeam = teamsData.find((t) => t.id === storedTeamId);

      if (validStoredTeam) {
        setActiveTeamId(storedTeamId);
      } else if (teamsData.length > 0) {
        setActiveTeamId(teamsData[0].id);
        localStorage.setItem("activeTeamId", teamsData[0].id);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const switchTeam = async (teamId: string) => {
    setActiveTeamId(teamId);
    localStorage.setItem("activeTeamId", teamId);

    // Update user's active team in Firestore
    if (user) {
      await setDoc(
        doc(db, "users", user.uid),
        {
          activeTeamId: teamId,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  };

  const createTeam = async (name: string, slug: string) => {
    if (!user) throw new Error("User not authenticated");

    const newTeam = {
      name,
      slug,
      plan: "free" as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      ownerId: user.uid,
      memberIds: [user.uid],
      settings: {
        defaultRole: "member" as const,
        allowInvites: true,
      },
    };

    const docRef = await addDoc(collection(db, "teams"), newTeam);

    // Add team member record
    await setDoc(doc(db, "teamMembers", `${user.uid}_${docRef.id}`), {
      userId: user.uid,
      teamId: docRef.id,
      role: "owner",
      joinedAt: serverTimestamp(),
    });

    // Update user's active team
    await setDoc(
      doc(db, "users", user.uid),
      {
        activeTeamId: docRef.id,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return docRef.id;
  };

  const activeTeam = teams.find((t) => t.id === activeTeamId);

  return {
    teams,
    activeTeam,
    activeTeamId,
    loading,
    switchTeam,
    createTeam,
  };
}
