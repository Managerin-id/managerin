import { useForm } from "react-hook-form";
import { useLocation } from "wouter";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type RegisterForm = {
  email: string;
  password: string;
  confirmPassword: string;
};

export default function Register() {
  const [, setLocation] = useLocation();

  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<RegisterForm>();

  async function onSubmit(data: RegisterForm) {
    if (data.password !== data.confirmPassword) {
      alert("Konfirmasi password tidak sama");
      return;
    }

    const res = await fetch("/api/auth/register", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? "Register gagal");
      return;
    }

    // setelah register langsung ke Wizard
    setLocation("/wizard");
  }

  return (
    <div className="fixed inset-0 bg-[#0d0d0f] flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 space-y-6">

        <div>
          <h1 className="text-2xl font-bold">Daftar Managerin</h1>
          <p className="text-sm text-muted-foreground">
            Buat akun baru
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
            {...register("password", {
              required: true,
              minLength: 8,
            })}
          />

          <Input
            type="password"
            placeholder="Konfirmasi Password"
            {...register("confirmPassword", {
              validate: (v) =>
                v === watch("password") || "Password tidak sama",
            })}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Mendaftar..." : "Daftar"}
          </Button>
        </form>

        <Button
          variant="ghost"
          className="w-full"
          onClick={() => setLocation("/login")}
        >
          Sudah punya akun? Masuk
        </Button>

      </Card>
    </div>
  );
}