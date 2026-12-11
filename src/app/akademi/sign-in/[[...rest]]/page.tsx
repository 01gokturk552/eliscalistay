import { SignIn } from "@clerk/nextjs";

export default function AkademiSignInPage() {
  return (
    <main className="admin-signin-page">
      <div className="admin-access-card">
        <img src="/elis-calistay-logo.png" alt="ELİS ÇALIŞTAY" width={64} height={64} />
        <h1>Akademi Paneli</h1>
        <p>Akademi başkanları için giriş paneli.</p>
        <SignIn />
      </div>
    </main>
  );
}
