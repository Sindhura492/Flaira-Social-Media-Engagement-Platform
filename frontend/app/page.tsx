"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "../components/ui/button";
import { Logo } from "../components/Logo";
import { useAuth } from "../contexts/AuthContext";
import { SocialMediaWatermark } from "../components/SocialMediaWatermark";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-500 border-r-transparent"></div>
          <p className="text-sm text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <>
      <SocialMediaWatermark />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="mx-auto max-w-4xl space-y-12">
          <div className="space-y-6">
            <div className="flex justify-center">
              <Logo size="large" />
            </div>
            <h1 className="text-7xl font-bold text-neutral-900">FLAIRA</h1>
            <div className="space-y-4">
              <p className="text-3xl font-semibold text-neutral-800">
                Your Full-Service Social Media & Marketing Partner
              </p>
              <p className="mx-auto max-w-2xl text-xl text-neutral-600 leading-relaxed">
                Powered by proprietary AI technology and driven by results.
              </p>
              <p className="mx-auto max-w-2xl text-lg text-neutral-500">
                Smart commenting and engagement tools designed to spark real connection.
                Intelligent matching system finds the right voices to tell your story authentically—and get results.
              </p>
            </div>
          </div>

          <div className="flex justify-center">
            <Button asChild size="lg" className="px-8 py-6 text-lg shadow-xl hover:shadow-2xl transition-all">
              <Link href="/create">Get Started</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
