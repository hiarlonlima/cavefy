import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  password: string;
  hasCompletedOnboarding: boolean;
  createdAt: string;
}

interface AuthStore {
  registeredUsers: RegisteredUser[];
  register: (name: string, email: string, password: string) => { success: boolean; error?: string; user?: RegisteredUser };
  authenticate: (email: string, password: string) => { success: boolean; error?: string; user?: RegisteredUser };
  markOnboardingComplete: (userId: string) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      registeredUsers: [],

      register: (name, email, password) => {
        const { registeredUsers } = get();
        const exists = registeredUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );

        if (exists) {
          return { success: false, error: "Este e-mail já está cadastrado." };
        }

        if (password.length < 6) {
          return { success: false, error: "A senha deve ter pelo menos 6 caracteres." };
        }

        const user: RegisteredUser = {
          id: `user-${Date.now()}`,
          name,
          email: email.toLowerCase(),
          password,
          hasCompletedOnboarding: false,
          createdAt: new Date().toISOString(),
        };

        set({ registeredUsers: [...registeredUsers, user] });
        return { success: true, user };
      },

      authenticate: (email, password) => {
        const { registeredUsers } = get();
        const user = registeredUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );

        if (!user) {
          return { success: false, error: "E-mail não encontrado." };
        }

        if (user.password !== password) {
          return { success: false, error: "Senha incorreta." };
        }

        return { success: true, user };
      },

      markOnboardingComplete: (userId) => {
        set((state) => ({
          registeredUsers: state.registeredUsers.map((u) =>
            u.id === userId ? { ...u, hasCompletedOnboarding: true } : u
          ),
        }));
      },
    }),
    {
      name: "cavefy-auth",
    }
  )
);
