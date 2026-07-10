import { useForm } from "react-hook-form";
import { useLocation } from "wouter";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type LoginForm = {
  email: string;
  password: string;
};

export default function Login() {
  const [, setLocation] = useLocation();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginForm>();

  async function onSubmit(data: LoginForm) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      alert("Email atau Password salah");
      return;
    }

    window.location.href = "/splash";
  }

  return (
    <div className="fixed inset-0 bg-[#0d0d0f] flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Managerin</h1>
          <p className="text-sm text-muted-foreground">
            Masuk ke akunmu
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <Input
            type="email"
            placeholder="Email"
            {...register("email", { required: true })}
          />

          <Input
            type="password"
            placeholder="Password"
            {...register("password", { required: true })}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Masuk..." : "Masuk"}
          </Button>
        </form>

        <Button
          variant="ghost"
          className="w-full"
          onClick={() => setLocation("/register")}
        >
          Belum punya akun? Daftar
        </Button>
      </Card>
    </div>
  );
}