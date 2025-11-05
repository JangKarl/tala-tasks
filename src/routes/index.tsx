import { useAuth } from "@/contexts/AuthContext";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: LandingPage });

function LandingPage() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to Tala Tasks</h1>
        <p className="text-gray-600 mb-8">Manage your tasks efficiently</p>
        <Link
          to={user ? "/app" : "/login"}
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {user ? "Enter App" : "Login"}
        </Link>
      </div>
    </div>
  );
}
