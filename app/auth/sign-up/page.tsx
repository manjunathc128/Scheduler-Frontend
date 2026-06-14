import { SignUpForm } from "@/components/auth/sign-up-form";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-2xl font-bold">Create Account</h1>
        <SignUpForm />
        <p className="text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/auth/sign-in" className="text-blue-600 underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
