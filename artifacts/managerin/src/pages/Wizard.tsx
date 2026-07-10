import { useState } from "react";
import { useLocation } from "wouter";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Wizard() {
  const [, setLocation] = useLocation();

  const [step, setStep] = useState(1);

  const [name, setName] = useState("");
  const [instrument, setInstrument] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);

  async function finish() {
    // TODO Sprint berikutnya:
    // simpan ke backend
    // PATCH /profile

    setLocation("/");
  }

  return (
    <div className="fixed inset-0 bg-[#0d0d0f] flex items-center justify-center p-6">
      <Card className="w-full max-w-lg p-6 space-y-6">

        <div>
          <h1 className="text-2xl font-bold">
            Selamat Datang di Managerin
          </h1>

          <p className="text-sm text-muted-foreground">
            Langkah {step} dari 3
          </p>
        </div>

        {step === 1 && (
          <>
            <Input
              placeholder="Nama Musisi"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Button
              className="w-full"
              disabled={!name}
              onClick={() => setStep(2)}
            >
              Lanjut
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <Input
              placeholder="Instrumen Utama"
              value={instrument}
              onChange={(e) => setInstrument(e.target.value)}
            />

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setStep(1)}
              >
                Kembali
              </Button>

              <Button
                className="flex-1"
                disabled={!instrument}
                onClick={() => setStep(3)}
              >
                Lanjut
              </Button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setPhoto(e.target.files?.[0] ?? null)
              }
            />

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setStep(2)}
              >
                Kembali
              </Button>

              <Button
                className="flex-1"
                onClick={finish}
              >
                Selesai
              </Button>
            </div>
          </>
        )}

      </Card>
    </div>
  );
}