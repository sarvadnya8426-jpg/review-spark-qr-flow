import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  ScriptOnce,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/brand";
import splashFont from "@/assets/poppins-bold.ttf.asset.json";
import { splashMarkup, splashCss, splashBootstrap, splashLogic } from "@/lib/landing-splash";

function NotFoundComponent() {
  return (
    <div className="bg-navy-hero flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="animate-fade-up">
        <Logo light />
        <h1 className="mt-10 font-serif text-8xl text-gold-gradient">404</h1>
        <div className="gold-divider mx-auto my-5" />
        <h2 className="text-2xl">This page has wandered off</h2>
        <p className="mt-2 text-ivory/70">The link may be old or mistyped.</p>
        <Link to="/" className="btn-gold mt-8">Back to home</Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card-premium max-w-md p-8 text-center animate-fade-up">
        <h1 className="text-2xl text-navy">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong. Please try again.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button className="btn-gold" onClick={() => { router.invalidate(); reset(); }}>Try again</button>
          <a href="/" className="btn-outline">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Review Spark" },
      { name: "description", content: "Help your shop collect honest Google reviews." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600&family=Playfair+Display:wght@500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{splashBootstrap}</ScriptOnce>
        <link rel="preload" href={splashFont.url} as="font" type="font/ttf" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: `@font-face { font-family: 'Review Spark Splash Poppins'; font-weight: 700; font-style: normal; font-display: block; src: url('${splashFont.url}') format('truetype'); }${splashCss}` }} />
        <HeadContent />
      </head>
      <body>
        <div id="splash" role="button" tabIndex={0} aria-label="Skip Review Spark introduction" dangerouslySetInnerHTML={{ __html: splashMarkup }} />
        <ScriptOnce>{splashLogic}</ScriptOnce>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster position="top-center" richColors toastOptions={{ style: { borderRadius: 16, fontFamily: "Inter, 'Noto Sans Devanagari', sans-serif" } }} />
    </QueryClientProvider>
  );
}
