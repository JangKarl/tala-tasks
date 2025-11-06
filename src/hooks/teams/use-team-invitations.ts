import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/config";
import { TeamInvitation } from "@/types/team";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";

export function useTeamInvitations(teamId?: string) {
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<
    TeamInvitation[]
  >([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!teamId) {
      setLoading(false);
      return;
    }

    const invitationsQuery = query(
      collection(db, "teamInvitations"),
      where("teamId", "==", teamId)
    );

    const unsubscribe = onSnapshot(invitationsQuery, (snapshot) => {
      const invitationsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        expiresAt: doc.data().expiresAt?.toDate(),
      })) as TeamInvitation[];

      setInvitations(invitationsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [teamId]);

  useEffect(() => {
    if (!user?.email) {
      setLoading(false);
      return;
    }

    const pendingQuery = query(
      collection(db, "teamInvitations"),
      where("invitedEmail", "==", user.email),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(pendingQuery, (snapshot) => {
      const pendingData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        expiresAt: doc.data().expiresAt?.toDate(),
      })) as TeamInvitation[];

      setPendingInvitations(pendingData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.email]);

  const inviteUser = async (
    teamId: string,
    teamName: string,
    email: string,
    role: "admin" | "member" | "viewer"
  ) => {
    if (!user) throw new Error("User not authenticated");

    const existingQuery = query(
      collection(db, "teamInvitations"),
      where("teamId", "==", teamId),
      where("invitedEmail", "==", email),
      where("status", "==", "pending")
    );

    const existingInvites = await getDocs(existingQuery);
    if (!existingInvites.empty) {
      throw new Error("An invitation has already been sent to this email.");
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = {
      teamId,
      teamName,
      invitedEmail: email.toLowerCase(),
      invitedBy: user.uid,
      inviterName: user.displayName || user.email || "Team member",
      role,
      status: "pending" as const,
      createdAt: serverTimestamp(),
      expiresAt,
    };

    const docRef = await addDoc(collection(db, "teamInvitations"), invitation);
    return docRef.id;
  };

  const acceptInvitation = async (invitationId: string) => {
    if (!user) throw new Error("User not authenticated");

    const invitationRef = doc(db, "teamInvitations", invitationId);
    const invitationSnap = await getDoc(invitationRef);

    if (!invitationSnap.exists()) {
      throw new Error("Invitation does not exist.");
    }

    const invitation = invitationSnap.data() as TeamInvitation;

    if (invitation.expiresAt && new Date(invitation.expiresAt) < new Date()) {
      await updateDoc(invitationRef, {
        status: "expired",
        updatedAt: serverTimestamp(),
      });
      throw new Error("Invitation has expired.");
    }

    const teamRef = doc(db, "teams", invitation.teamId);
    const teamSnap = await getDoc(teamRef);

    if (!teamSnap.exists()) {
      throw new Error("Team does not exist.");
    }

    const teamData = teamSnap.data();
    const memberIds = teamData.memberIds || [];

    if (!memberIds.includes(user.uid)) {
      await updateDoc(teamRef, {
        memberIds: [...memberIds, user.uid],
        updatedAt: serverTimestamp(),
      });
    }

    await setDoc(doc(db, "teamMembers", `${user.uid}_${invitation.teamId}`), {
      userId: user.uid,
      teamId: invitation.teamId,
      role: invitation.role,
      joinedAt: serverTimestamp(),
    });

    await updateDoc(invitationRef, {
      status: "accepted",
      acceptedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return invitation.teamId;
  };

  const declineInvitation = async (invitationId: string) => {
    const invitationRef = doc(db, "teamInvitations", invitationId);

    await updateDoc(invitationRef, {
      status: "declined",
      declinedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const cancelInvitation = async (invitation: string) => {
    const invitationRef = doc(db, "teamInvitations", invitation);

    await updateDoc(invitationRef, {
      status: "declined",
      cancelledAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  return {
    invitations,
    pendingInvitations,
    loading,
    inviteUser,
    acceptInvitation,
    declineInvitation,
    cancelInvitation,
  };
}
