import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";
import { IcLoader } from "../components/Icons";

export default function LoginPage() {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    await login(email, password);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-black text-white font-jakarta relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl opacity-50 animate-pulse"></div>
        <div className="absolute top-1/2 -right-32 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl opacity-40"></div>
      </div>

      <div className="z-10 w-full max-w-md space-y-8 animate-slide-up">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Welcome Back
          </h1>
          <p className="text-white/50 text-sm">Sign in to your technician account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-white/[0.03] backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs text-center font-medium alert-shake">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 ml-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-5 py-3.5 bg-white/[0.05] border border-white/10 rounded-2xl text-white placeholder-white/20 focus:bg-white/[0.08] focus:border-orange-500/50 transition-all outline-none"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 ml-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" // Suggest password123 as placeholder hint maybe?
                className="w-full px-5 py-3.5 bg-white/[0.05] border border-white/10 rounded-2xl text-white placeholder-white/20 focus:bg-white/[0.08] focus:border-orange-500/50 transition-all outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button 
              full 
              variant="orange" 
              loading={loading} 
              className="h-12 text-base shadow-lg shadow-orange-500/20"
            >
              Sign In
            </Button>
          </div>
        </form>

        <p className="text-center text-xs text-white/30">
          Note: Use <code className="bg-white/10 px-1 py-0.5 rounded text-white/60">password123</code> to login
        </p>
      </div>
    </div>
  );
}