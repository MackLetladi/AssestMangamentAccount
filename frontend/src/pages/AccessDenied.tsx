import { ShieldX } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function AccessDenied() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
        <ShieldX size={32} className="text-red-500" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
      <p className="text-gray-500 mb-6 max-w-md">
        You do not have permission to view this page. Please contact your administrator if you believe this is an error.
      </p>
      <button
        onClick={() => navigate("/")}
        className="px-5 py-2.5 bg-[var(--color-sage-green)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition"
      >
        Go to Dashboard
      </button>
    </div>
  );
}
