import { Helmet } from "react-helmet-async";

interface SeoProps {
  title: string;
  description: string;
  canonicalPath?: string; // np. "/", "/uptime"
  noIndex?: boolean;
}

function getSiteOrigin(): string {
  const envUrl = (import.meta as any)?.env?.VITE_SITE_URL as string | undefined;
  if (envUrl) return envUrl.replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "https://www.pogoda.tech";
}

export default function Seo({
  title,
  description,
  canonicalPath,
  noIndex,
}: SeoProps) {
  const origin = getSiteOrigin();
  const canonical = canonicalPath ? `${origin}${canonicalPath}` : origin;

  const fullTitle = `${title} | Pogoda.tech`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />

      {canonical ? <link rel="canonical" href={canonical} /> : null}

      <meta property="og:site_name" content="Pogoda.tech" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      <meta property="og:type" content="website" />

      <meta name="robots" content={"index, follow"} />
    </Helmet>
  );
}
