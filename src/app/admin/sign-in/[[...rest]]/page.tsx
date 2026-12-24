import { SignIn } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AdminSignInPage() {
  const clerkConfigured = Boolean(
    process.env.CLERK_SECRET_KEY &&
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );

  if (!clerkConfigured) {
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <Link href="/" className="admin-signin-brand" aria-label="ELİS ULUSAL FORUM ana sayfa">
            <Image
              src="/elis-ulusal-forum-logo.png"
              alt="ELİS ULUSAL FORUM"
              width={44}
              height={44}
              priority
            />
          </Link>
          <h1>Admin girişi yapılandırılmadı.</h1>
          <p>Clerk anahtarlarını Vercel ortam değişkenlerine ekleyin.</p>
          <Link className="btn btn-primary btn-sm" href="/">
            Ana sayfaya dön →
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-signin-page">
      <div className="admin-signin-inner">
        <Link href="/" className="admin-signin-brand" aria-label="ELİS ULUSAL FORUM ana sayfa">
          <Image
            src="/elis-ulusal-forum-logo.png"
            alt="ELİS ULUSAL FORUM"
            width={48}
            height={48}
            priority
          />
          <div className="admin-signin-brand-text">
            <strong>ELİS</strong>
            <span>Yönetim Paneli</span>
          </div>
        </Link>

        <div className="admin-signin-card">
          <SignIn
            path="/admin/sign-in"
            routing="path"
            appearance={{
              variables: {
                colorPrimary: "#0a0a0a",
                colorForeground: "#0a0a0a",
                colorMutedForeground: "#525252",
                colorBackground: "#ffffff",
                colorInput: "#ffffff",
                colorInputForeground: "#0a0a0a",
                borderRadius: "4px",
                fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
              },
              elements: {
                rootBox: { width: "100%" },
                cardBox: {
                  width: "100%",
                  boxShadow: "none",
                  border: "1px solid #e5e5e5",
                  borderRadius: "4px",
                },
                card: {
                  boxShadow: "none",
                  borderRadius: "4px",
                },
                headerTitle: {
                  fontWeight: "600",
                  letterSpacing: "-0.02em",
                },
                formButtonPrimary: {
                  backgroundColor: "#0a0a0a",
                  color: "#ffffff",
                  boxShadow: "none",
                },
                footer: {
                  background: "#fafafa",
                  borderTop: "1px solid #e5e5e5",
                },
              },
            }}
          />
        </div>

        <Link href="/" className="admin-signin-back">
          ← Ana sayfaya dön
        </Link>
      </div>
    </main>
  );
}
