import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  signIn,
  signUp,
  signInWithGoogle,
  signOut as firebaseSignOut,
} from "../lib/firebase/auth";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

export const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      signIn(email, password),
    onSuccess: () => {
      toast.success("Welcome back!");
      navigate({ to: "/app" });
    },
    onError: (error: any) => {
      const errorMessage = getAuthErrorMessage(error.code);
      toast.error(errorMessage);
    },
  });
};

export const useRegister = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      signUp(email, password),
    onSuccess: () => {
      toast.success("Account created successfully!");
      navigate({ to: "/app" });
    },
    onError: (error: any) => {
      const errorMessage = getAuthErrorMessage(error.code);
      toast.error(errorMessage);
    },
  });
};

export const useGoogleLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: () => {
      toast.success("Signed in with Google!");
      navigate({ to: "/app" });
    },
    onError: (error: any) => {
      const errorMessage = getAuthErrorMessage(error.code);
      toast.error(errorMessage);
    },
  });
};

export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: firebaseSignOut,
    onSuccess: () => {
      queryClient.clear();
      localStorage.removeItem("activeTeamId");
      toast.success("Signed out successfully");
      navigate({ to: "/" });
    },
    onError: (error: any) => {
      toast.error("Failed to sign out");
      console.error("Logout error:", error);
    },
  });
};

function getAuthErrorMessage(errorCode: string): string {
  const errorMessages: Record<string, string> = {
    "auth/email-already-in-use": "This email is already registered",
    "auth/invalid-email": "Invalid email address",
    "auth/operation-not-allowed": "Operation not allowed",
    "auth/weak-password": "Password is too weak. Use at least 6 characters",
    "auth/user-disabled": "This account has been disabled",
    "auth/user-not-found": "No account found with this email",
    "auth/wrong-password": "Incorrect email or password",
    "auth/invalid-credential": "Invalid email or password",
    "auth/too-many-requests": "Too many attempts. Please try again later",
    "auth/network-request-failed":
      "Network error. Please check your connection",
    "auth/popup-closed-by-user": "Sign-in popup was closed",
    "auth/cancelled-popup-request": "Sign-in was cancelled",
  };

  return errorMessages[errorCode] || "An error occurred. Please try again";
}
