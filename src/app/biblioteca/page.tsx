import { auth } from "@/app/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function BibliotecaContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <main>
      <h1>Minha biblioteca</h1>

      <p>Olá, {session.user.name}!</p>
    </main>
  );
}

export default function BibliotecaPage() {
  return (
    <Suspense
      fallback={
        <main>
          <h1>Minha biblioteca</h1>
          <p>Carregando biblioteca...</p>
        </main>
      }
    >
      <BibliotecaContent />
    </Suspense>
  );
}