"use client";

import { useAuth } from "../contexts/AuthContext";
import { Button } from "./ui/button";

export function FloatingLogout() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <Button
        onClick={logout}
        size="lg"
        className="rounded-full bg-red-600 text-white shadow-xl hover:bg-red-700 hover:shadow-2xl transition-all hover:scale-105 px-6 py-3 font-semibold"
      >
        <svg
          className="mr-2 h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
          />
        </svg>
        Logout
      </Button>
    </div>
  );
}

