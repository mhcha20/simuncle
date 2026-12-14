import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { CustomSEO } from "@/components/SEO";
import { ABOUT } from "@shared/aboutContent";

export default function About() {
  const { language } = useLanguage();
  const c = ABOUT[language] ?? ABOUT.en;

  return (
    <div className="min-h-screen bg-background">
      <CustomSEO title={c.title} description={c.intro} path="/about" />
      <div className="container max-w-3xl py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          {c.back}
        </Link>
        <h1 className="text-3xl font-bold mb-6">{c.title}</h1>
        <p className="leading-relaxed mb-8">{c.intro}</p>
        {c.sections.map(section => (
          <section key={section.heading} className="mb-8">
            <h2 className="text-xl font-semibold mb-3">{section.heading}</h2>
            <div className="space-y-3 leading-relaxed text-foreground/90">
              {section.body.map(p => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
