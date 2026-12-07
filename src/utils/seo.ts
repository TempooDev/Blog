import type { CollectionEntry } from "astro:content";
import type { Lang } from "./routing";

export const SITE_NAME = "Antonio Bermúdez";
export const DEFAULT_IMAGE = "/assets/portrait.webp";

export const OG_LOCALES: Record<Lang, string> = {
    en: "en_US",
    es: "es_ES",
};

const AUTHOR = {
    "@type": "Person",
    name: "Antonio Bermúdez Rodríguez",
    jobTitle: "Software Engineer",
    sameAs: [
        "https://github.com/TempooDev",
        "https://www.linkedin.com/in/antoniobermudezr/",
    ],
};

const HOME_JOB_TITLE: Record<Lang, string> = {
    en: "AI and technology consultant",
    es: "Consultor de IA y tecnología",
};

export function getPersonJsonLd(site: URL, lang: Lang) {
    return [
        {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: site.href,
            inLanguage: ["en", "es"],
        },
        {
            "@context": "https://schema.org",
            ...AUTHOR,
            jobTitle: HOME_JOB_TITLE[lang],
            url: site.href,
            image: new URL(DEFAULT_IMAGE, site).href,
        },
    ];
}

export function getEntryJsonLd(
    entry: CollectionEntry<"blog" | "work" | "newsletter">,
    url: URL,
    lang: Lang,
    image: string,
) {
    return [
        {
            "@context": "https://schema.org",
            "@type": entry.collection === "work" ? "CreativeWork" : "BlogPosting",
            headline: entry.data.title,
            description: entry.data.description,
            image,
            ...(entry.data.publishDate && { datePublished: entry.data.publishDate.toISOString() }),
            inLanguage: lang,
            keywords: entry.data.tags.join(", "),
            mainEntityOfPage: url.href,
            url: url.href,
            author: { ...AUTHOR, url: url.origin },
            publisher: { ...AUTHOR, url: url.origin },
        },
    ];
}

export function getServiceJsonLd({
    name,
    description,
    url,
    lang,
    breadcrumbs,
    faq = [],
}: {
    name: string;
    description: string;
    url: URL;
    lang: Lang;
    breadcrumbs: { name: string; url: string }[];
    faq?: { question: string; answer: string }[];
}) {
    const data: object[] = [
        {
            "@context": "https://schema.org",
            "@type": "Service",
            name,
            serviceType: name,
            description,
            url: url.href,
            areaServed: ["ES", "EU"],
            provider: {
                "@type": "Person",
                name: SITE_NAME,
                url: new URL(`/${lang}/about/`, url).href,
            },
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbs.map((crumb, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: crumb.name,
                item: crumb.url,
            })),
        },
    ];
    if (faq.length) {
        data.push({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map(({ question, answer }) => ({
                "@type": "Question",
                name: question,
                acceptedAnswer: { "@type": "Answer", text: answer.replace(/<[^>]+>/g, "") },
            })),
        });
    }
    return data;
}

/**
 * The page title is already the only <h1>; headings written as `#` in the CMS
 * body would add a second one, so they are rendered as <h2>.
 */
export function demoteHeadings(html: string) {
    if (!/<h1[\s>]/i.test(html)) return html;
    // Shift every level down so sub-sections keep their nesting (h6 stays h6).
    return html.replace(/<(\/?)h([1-5])(?=[\s>])/gi, (_, slash, level) => `<${slash}h${Number(level) + 1}`);
}

/** Collapses whitespace and cuts at a word boundary so search results don't truncate mid-word. */
export function toMetaDescription(text: string, max = 160) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (clean.length <= max) return clean;
    const cut = clean.slice(0, max - 1);
    const lastSpace = clean[max - 1] === " " ? cut.length : cut.lastIndexOf(" ");
    const trimmed = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
    return `${trimmed.replace(/[\s,.;:]+$/, "")}…`;
}
