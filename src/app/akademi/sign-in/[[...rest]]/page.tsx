import { SignIn } from "@clerk/nextjs";
import Image from "next/image";

export default function AkademiSignInPage() {
  return (
    <main className="admin-signin-page">
      <div className="admin-access-card">
        <Image src="/elis-ulusal-forum-logo.png" alt="ELİS ULUSAL FORUM" width={64} height={64} priority />
        <h1>Akademi Paneli</h1>
        <p>Akademi başkanları için giriş paneli.</p>
        <SignIn />
      </div>
    </main>
  );
}
