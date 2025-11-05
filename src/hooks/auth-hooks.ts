import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  signIn,
  signUp,
  signInWithGoogle,
  signOut as firebaseSignOut,
} from "../lib/firebase/auth";
import { useNavigate } from "@tanstack/react-router";

export const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      signIn(email, password),
    onSuccess: () => {
      navigate({ to: "/app" });
    },
  });
};

export const useRegister = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      signUp(email, password),
    onSuccess: () => {
      navigate({ to: "/app" });
    },
  });
};

export const useGoogleLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: () => {
      navigate({ to: "/app" });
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
      navigate({ to: "/" });
    },
  });
};
