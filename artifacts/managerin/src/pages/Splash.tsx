import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "../contexts/AuthContext";

export default function Splash() {
  const [, setLocation] = useLocation();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      setLocation("/login");
      return;
    }

    // TODO:
    // nanti cek apakah Wizard sudah selesai.
    // sementara langsung ke Dashboard.
    setLocation("/");
  }, [loading, user]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#0d0d0f] text-white">
      <div className="text-center">
        <h1 className="text-2xl font-bold">MANAGERIN</h1>
        <p className="mt-2 text-sm text-gray-400">Loading...</p>
      </div>
    </div>
  );
}