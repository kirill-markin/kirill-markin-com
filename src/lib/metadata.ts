import { mediaImageMetadata, resolveMediaUrl } from '@/lib/mediaUrls';
import { Metadata } from 'next';
import { getLocaleForLanguage, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, getPathSegmentByLanguage, getTranslation, getSubPathSegmentByLanguage } from '@/lib/localization';
import { SITE_URL, VCARD_DATA } from '@/data/contacts';
import { samoDanniEood } from '@/data/samoDanniEood';

/**
 * Generate base metadata for all pages
 * @param language Language code
 * @returns Metadata object
 */
function getBaseMetadata(language: string): Metadata {
    const homeTranslations = getTranslation('home', language);

    return {
        title: homeTranslations.metaTitle || homeTranslations.title,
        description: homeTranslations.metaDescription || homeTranslations.description,
        openGraph: {
            locale: getLocaleForLanguage(language),
            siteName: VCARD_DATA.fullName,
            type: 'website',
        },
        twitter: {
            card: 'summary_large_image',
        },
    };
}

/**
 * Generate language alternates for all pages
 * @param currentLanguage Current language
 * @param basePath Base path of the page (without language)
 * @param slug Additional URL parameter (optional)
 * @returns Object with language alternate links
 */
function getLanguageAlternates(
    currentLanguage: string,
    basePath: string,
    slug?: string
): Record<string, string> {
    const alternates: Record<string, string> = {};

    for (const lang of SUPPORTED_LANGUAGES) {
        if (lang === currentLanguage) continue;

        let path = '';

        // For English (default)
        if (lang === DEFAULT_LANGUAGE) {
            path = `/${basePath}${slug ? `/${slug}` : ''}`;
        }
        // For other languages
        else {
            const localizedBasePath = getPathSegmentByLanguage(basePath, lang);
            path = `/${lang}/${localizedBasePath}${slug ? `/${slug}` : ''}`;
        }

        alternates[lang] = `${SITE_URL}${path}`;
    }

    return alternates;
}

/**
 * Derive the Markdown-alternate URL from a canonical URL.
 * Strips trailing slashes and query parameters, appends `.md`,
 * and returns an absolute URL to avoid root-path serialization quirks.
 */
export function getMarkdownPath(canonicalUrl: string): string {
    let path: string;
    if (canonicalUrl.startsWith('http')) {
        path = new URL(canonicalUrl).pathname;
    } else {
        path = canonicalUrl.split('?')[0];
    }
    path = path.replace(/\/+$/, '');
    const markdownPath = path === '' ? '/.md' : `${path}.md`;
    return `${SITE_URL}${markdownPath}`;
}

/**
 * Generate metadata for the home page
 * @param language Language code
 * @returns Metadata object
 */
export function generateHomePageMetadata(language: string): Metadata {
    const homeTranslations = getTranslation('home', language);
    const baseMetadata = getBaseMetadata(language);

    const canonicalUrl = language === DEFAULT_LANGUAGE
        ? `${SITE_URL}/`
        : `${SITE_URL}/${language}`;

    // Get language alternates
    const alternates = getLanguageAlternates(language, '', '');

    // Add current language to alternates
    alternates[language] = canonicalUrl;

    // Use metaTitle and metaDescription for SEO metadata
    const metaTitle = homeTranslations.metaTitle || homeTranslations.title;
    const metaDescription = homeTranslations.metaDescription || homeTranslations.description;

    return {
        ...baseMetadata,
        title: metaTitle,
        description: metaDescription,
        openGraph: {
            ...baseMetadata.openGraph,
            title: metaTitle,
            description: metaDescription,
            url: canonicalUrl,
            images: [
                {
                    ...mediaImageMetadata('/articles/preview-main.webp', { width: 1200, height: 630 }),
                    alt: metaTitle,
                }
            ],
        },
        twitter: {
            ...baseMetadata.twitter,
            title: metaTitle,
            description: metaDescription,
            images: [resolveMediaUrl('/articles/preview-main.webp')],
        },
        alternates: {
            canonical: canonicalUrl,
            languages: alternates,
        },
    };
}

/**
 * Generate metadata for the articles page
 * @param options Parameters for metadata generation
 * @returns Metadata object
 */
export function generateArticlesPageMetadata(
    options: {
        language: string;
        tag?: string;
    }
): Metadata {
    const { language, tag } = options;
    const articlesTranslations = getTranslation('articles', language);
    const baseMetadata = getBaseMetadata(language);

    // Create title and description - strictly use the values from translations
    // without modifying them to prevent duplication
    let title: string = articlesTranslations.metaTitle || articlesTranslations.title;
    let description: string = articlesTranslations.metaDescription || String(articlesTranslations.description);

    // Only customize for tags, otherwise use exact translation strings
    if (tag) {
        const formattedTag = tag.charAt(0).toUpperCase() + tag.slice(1);
        // Create SEO-optimized title for tag pages with proper length (50-70 chars)
        title = `${formattedTag} Articles | AI Strategy & Technology | Kirill Markin`;

        // Create SEO-optimized description for tag pages with proper length (140-160 chars)
        description = `Expert articles and guides about ${tag} in artificial intelligence and technology. Strategic insights and implementation strategies by Kirill Markin.`;
    }

    // Create canonical URL
    const articlesSegment = language === DEFAULT_LANGUAGE
        ? 'articles'
        : getPathSegmentByLanguage('articles', language);

    const canonicalUrl = language === DEFAULT_LANGUAGE
        ? `${SITE_URL}/articles/${tag ? `?tag=${tag}` : ''}`
        : `${SITE_URL}/${language}/${articlesSegment}/${tag ? `?tag=${tag}` : ''}`;

    // Generate hreflang alternates for all supported languages
    const languageAlternates: Record<string, string> = {};

    // Add current language to alternates
    languageAlternates[language] = canonicalUrl;

    // Generate alternates for other languages
    for (const lang of SUPPORTED_LANGUAGES) {
        if (lang === language) continue;

        const langArticlesSegment = lang === DEFAULT_LANGUAGE
            ? 'articles'
            : getPathSegmentByLanguage('articles', lang);

        const alternateUrl = lang === DEFAULT_LANGUAGE
            ? `${SITE_URL}/articles/${tag ? `?tag=${tag}` : ''}`
            : `${SITE_URL}/${lang}/${langArticlesSegment}/${tag ? `?tag=${tag}` : ''}`;

        languageAlternates[lang] = alternateUrl;
    }

    return {
        ...baseMetadata,
        title,
        description,
        openGraph: {
            ...baseMetadata.openGraph,
            title,
            description,
            url: canonicalUrl,
            images: [
                {
                    ...mediaImageMetadata('/articles/articles-hero.webp', { width: 1200, height: 630 }),
                    alt: `${VCARD_DATA.fullName} Articles`,
                }
            ],
        },
        twitter: {
            ...baseMetadata.twitter,
            title,
            description,
            images: [resolveMediaUrl('/articles/articles-hero.webp')],
        },
        alternates: {
            canonical: canonicalUrl,
            languages: languageAlternates,
            types: { 'text/markdown': getMarkdownPath(canonicalUrl) },
        },
    };
}

/**
 * Generate metadata for the services page
 * @param options Parameters for metadata generation
 * @returns Metadata object
 */
export function generateServicesPageMetadata(
    options: {
        language: string;
        category?: string;
    }
): Metadata {
    const { language, category } = options;
    const servicesTranslations = getTranslation('services', language);
    const baseMetadata = getBaseMetadata(language);

    // Create title and description - strictly use the values from translations
    // without modifying them to prevent duplication
    let title: string = servicesTranslations.metaTitle || servicesTranslations.title;
    let description: string = servicesTranslations.metaDescription || String(servicesTranslations.description);

    // Only customize for specific categories, otherwise use exact translation strings
    if (category && category !== 'all' && servicesTranslations.serviceCategories) {
        // Get category display name from translation
        let categoryDisplay: string = category.charAt(0).toUpperCase() + category.slice(1);

        // Use type assertion to safely access the category display name
        if (servicesTranslations.serviceCategories &&
            typeof servicesTranslations.serviceCategories === 'object' &&
            category in servicesTranslations.serviceCategories) {
            const categoryKey = category as keyof typeof servicesTranslations.serviceCategories;
            categoryDisplay = String(servicesTranslations.serviceCategories[categoryKey]);
        }

        // Check if we have specific metadata for this category
        if (servicesTranslations.categoryMetadata &&
            typeof servicesTranslations.categoryMetadata === 'object' &&
            category in servicesTranslations.categoryMetadata) {

            // Use category-specific metadata if available
            const categoryMetadata = (servicesTranslations.categoryMetadata as Record<string, { metaTitle?: string; metaDescription?: string; }>)[category];

            if (categoryMetadata.metaTitle) {
                title = categoryMetadata.metaTitle;
            } else {
                // Fallback to generated title
                title = `${categoryDisplay} ${servicesTranslations.title}`;
            }

            if (categoryMetadata.metaDescription) {
                description = categoryMetadata.metaDescription;
            }
        } else {
            // Fallback to generated title if no specific metadata
            title = `${categoryDisplay} ${servicesTranslations.title}`;
        }
    }

    // Create canonical URL - always point to base services page without parameters
    const servicesSegment = language === DEFAULT_LANGUAGE
        ? 'services'
        : getPathSegmentByLanguage('services', language);

    const canonicalUrl = language === DEFAULT_LANGUAGE
        ? `${SITE_URL}/services/`
        : `${SITE_URL}/${language}/${servicesSegment}/`;

    // For language alternates, preserve the current category filter
    let categoryParam = '';
    if (category && category !== 'all') {
        // Get the localized category name for the current language
        const localizedCategoryName = getSubPathSegmentByLanguage('services', category, language);
        categoryParam = `?category=${localizedCategoryName}`;
    }

    // Generate hreflang alternates for all supported languages
    const languageAlternates: Record<string, string> = {};

    // Add current language to alternates with category filter if present (for language switching)
    const currentLanguageUrl = language === DEFAULT_LANGUAGE
        ? `${SITE_URL}/services/${categoryParam}`
        : `${SITE_URL}/${language}/${servicesSegment}/${categoryParam}`;
    languageAlternates[language] = currentLanguageUrl;

    // Generate alternates for other languages
    for (const lang of SUPPORTED_LANGUAGES) {
        if (lang === language) continue;

        const langServicesSegment = lang === DEFAULT_LANGUAGE
            ? 'services'
            : getPathSegmentByLanguage('services', lang);

        // Use localized category name for each language
        let langCategoryParam = '';
        if (category && category !== 'all') {
            const langLocalizedCategoryName = getSubPathSegmentByLanguage('services', category, lang);
            langCategoryParam = `?category=${langLocalizedCategoryName}`;
        }

        const alternateUrl = lang === DEFAULT_LANGUAGE
            ? `${SITE_URL}/services/${langCategoryParam}`
            : `${SITE_URL}/${lang}/${langServicesSegment}/${langCategoryParam}`;

        languageAlternates[lang] = alternateUrl;
    }

    return {
        ...baseMetadata,
        title,
        description,
        openGraph: {
            ...baseMetadata.openGraph,
            title,
            description,
            url: canonicalUrl,
            images: [
                {
                    ...mediaImageMetadata('/services/services-hero.webp', { width: 1200, height: 630 }),
                    alt: `${VCARD_DATA.fullName} Services`,
                }
            ],
        },
        twitter: {
            ...baseMetadata.twitter,
            title,
            description,
            images: [resolveMediaUrl('/services/services-hero.webp')],
        },
        alternates: {
            canonical: canonicalUrl,
            languages: languageAlternates,
            types: { 'text/markdown': getMarkdownPath(canonicalUrl) },
        },
    };
}

/**
 * Generate metadata for meeting booking pages
 * @param options Parameters for metadata generation
 * @returns Metadata object
 */
export function generateMeetPageMetadata(
    options: {
        language: string;
        type?: 'index' | 'short' | 'medium' | 'long' | 'all';
    }
): Metadata {
    const { language, type = 'index' } = options;
    const meetTranslations = getTranslation('meet', language);
    const baseMetadata = getBaseMetadata(language);

    // Create title and description based on page type
    // Strictly use the exact values from translations when possible
    let title: string;
    let description: string;
    const imagePath: string = resolveMediaUrl('/images/meeting-booking.webp');
    let canonicalPath: string;

    if (type === 'short') {
        // Use exact localized titles and descriptions from translations
        title = meetTranslations.shortMeeting?.metaTitle ||
            meetTranslations.shortMeeting?.title || '15-Minute Welcome Meeting';
        description = String(meetTranslations.shortMeeting?.metaDescription ||
            meetTranslations.shortMeeting?.description ||
            'Schedule a free 15-minute introduction call with Kirill Markin to discuss your needs and how we can work together.');
        canonicalPath = '/meet/short/';
    } else if (type === 'medium') {
        title = meetTranslations.mediumMeeting?.metaTitle ||
            meetTranslations.mediumMeeting?.title || '30-Minute Strategy Session';
        description = String(meetTranslations.mediumMeeting?.metaDescription ||
            meetTranslations.mediumMeeting?.description ||
            'Schedule a 30-minute focused consultation to discuss your AI implementation needs and strategic planning.');
        canonicalPath = '/meet/medium/';
    } else if (type === 'long') {
        title = meetTranslations.longMeeting?.metaTitle ||
            meetTranslations.longMeeting?.title || '60-Minute Deep Dive';
        description = String(meetTranslations.longMeeting?.metaDescription ||
            meetTranslations.longMeeting?.description ||
            'Schedule a comprehensive 60-minute consultation for detailed AI strategy planning and implementation roadmap.');
        canonicalPath = '/meet/long/';
    } else if (type === 'all') {
        title = meetTranslations.allMeetings?.metaTitle ||
            meetTranslations.allMeetings?.title || 'All Meeting Options';
        description = String(meetTranslations.allMeetings?.metaDescription ||
            meetTranslations.allMeetings?.description ||
            'Choose from all available consultation options and time slots with Kirill Markin.');
        canonicalPath = '/meet/all/';
    } else {
        // For the main meet page, use the exact translations
        title = meetTranslations.metaTitle ||
            meetTranslations.title || 'Meeting Booking Options';
        description = String(meetTranslations.metaDescription ||
            meetTranslations.description ||
            'Select your preferred meeting option with Kirill Markin. Choose meeting timing and duration.');
        canonicalPath = '/meet/';
    }

    // Create canonical URL
    const meetSegment = language === DEFAULT_LANGUAGE
        ? 'meet'
        : getPathSegmentByLanguage('meet', language);

    let meetTypeSegment = '';
    if (type === 'short') {
        meetTypeSegment = language === DEFAULT_LANGUAGE
            ? '/short'
            : `/${getSubPathSegmentByLanguage('meet', 'short', language)}`;
    } else if (type === 'medium') {
        meetTypeSegment = language === DEFAULT_LANGUAGE
            ? '/medium'
            : `/${getSubPathSegmentByLanguage('meet', 'medium', language)}`;
    } else if (type === 'long') {
        meetTypeSegment = language === DEFAULT_LANGUAGE
            ? '/long'
            : `/${getSubPathSegmentByLanguage('meet', 'long', language)}`;
    } else if (type === 'all') {
        meetTypeSegment = language === DEFAULT_LANGUAGE
            ? '/all'
            : `/${getSubPathSegmentByLanguage('meet', 'all', language)}`;
    }

    const canonicalUrl = language === DEFAULT_LANGUAGE
        ? `${SITE_URL}${canonicalPath}`
        : `${SITE_URL}/${language}/${meetSegment}${meetTypeSegment}/`;

    // Generate hreflang alternates for all supported languages
    const languageAlternates: Record<string, string> = {};

    // Add current language to alternates
    languageAlternates[language] = canonicalUrl;

    // Generate alternates for other languages
    for (const lang of SUPPORTED_LANGUAGES) {
        if (lang === language) continue;

        const langMeetSegment = lang === DEFAULT_LANGUAGE
            ? 'meet'
            : getPathSegmentByLanguage('meet', lang);

        let langMeetTypeSegment = '';
        if (type === 'short') {
            langMeetTypeSegment = lang === DEFAULT_LANGUAGE
                ? '/short'
                : `/${getSubPathSegmentByLanguage('meet', 'short', lang)}`;
        } else if (type === 'medium') {
            langMeetTypeSegment = lang === DEFAULT_LANGUAGE
                ? '/medium'
                : `/${getSubPathSegmentByLanguage('meet', 'medium', lang)}`;
        } else if (type === 'long') {
            langMeetTypeSegment = lang === DEFAULT_LANGUAGE
                ? '/long'
                : `/${getSubPathSegmentByLanguage('meet', 'long', lang)}`;
        } else if (type === 'all') {
            langMeetTypeSegment = lang === DEFAULT_LANGUAGE
                ? '/all'
                : `/${getSubPathSegmentByLanguage('meet', 'all', lang)}`;
        }

        const alternateUrl = lang === DEFAULT_LANGUAGE
            ? `${SITE_URL}/meet${langMeetTypeSegment}/`
            : `${SITE_URL}/${lang}/${langMeetSegment}${langMeetTypeSegment}/`;

        languageAlternates[lang] = alternateUrl;
    }

    return {
        ...baseMetadata,
        title,
        description,
        openGraph: {
            ...baseMetadata.openGraph,
            title,
            description,
            url: canonicalUrl,
            images: [
                {
                    ...mediaImageMetadata(imagePath, { width: 1200, height: 630 }),
                    alt: title,
                }
            ],
        },
        twitter: {
            ...baseMetadata.twitter,
            title,
            description,
            images: [imagePath],
        },
        alternates: {
            canonical: canonicalUrl,
            languages: languageAlternates,
            types: { 'text/markdown': getMarkdownPath(canonicalUrl) },
        },
    };
}

/**
 * Generate metadata for payment pages
 * @param options Parameters for metadata generation
 * @returns Metadata object
 */
export function generatePayPageMetadata(
    options: {
        language: string;
        type?: 'index' | 'stripe';
    }
): Metadata {
    const { language, type = 'index' } = options;
    const payTranslations = getTranslation('pay', language);
    const baseMetadata = getBaseMetadata(language);

    // Create title and description based on page type
    // Strictly use the exact values from translations when possible
    let title: string;
    let description: string;
    const imagePath: string = resolveMediaUrl('/images/payment.webp');
    let canonicalPath: string;

    if (type === 'stripe') {
        // Use exact localized titles and descriptions from translations
        title = payTranslations.stripe?.metaTitle ||
            payTranslations.stripe?.title || 'Pay with Stripe';
        description = String(payTranslations.stripe?.metaDescription ||
            payTranslations.stripe?.description ||
            'Secure payment with credit or debit card through Stripe payment system.');
        canonicalPath = '/pay/stripe/';
    } else {
        // For the main pay page, use the exact translations
        title = payTranslations.metaTitle ||
            payTranslations.title || 'Payment Options';
        description = String(payTranslations.metaDescription ||
            payTranslations.description ||
            'Select your preferred payment method for services with Kirill Markin.');
        canonicalPath = '/pay/';
    }

    // Create canonical URL
    const paySegment = language === DEFAULT_LANGUAGE
        ? 'pay'
        : getPathSegmentByLanguage('pay', language);

    let payTypeSegment = '';
    if (type === 'stripe') {
        payTypeSegment = language === DEFAULT_LANGUAGE
            ? '/stripe'
            : `/${getSubPathSegmentByLanguage('pay', 'stripe', language)}`;
    }

    const canonicalUrl = language === DEFAULT_LANGUAGE
        ? `${SITE_URL}${canonicalPath}`
        : `${SITE_URL}/${language}/${paySegment}${payTypeSegment}/`;

    // Generate hreflang alternates for all supported languages
    const languageAlternates: Record<string, string> = {};

    // Add current language to alternates
    languageAlternates[language] = canonicalUrl;

    // Generate alternates for other languages
    for (const lang of SUPPORTED_LANGUAGES) {
        if (lang === language) continue;

        const langPaySegment = lang === DEFAULT_LANGUAGE
            ? 'pay'
            : getPathSegmentByLanguage('pay', lang);

        let langPayTypeSegment = '';
        if (type === 'stripe') {
            langPayTypeSegment = lang === DEFAULT_LANGUAGE
                ? '/stripe'
                : `/${getSubPathSegmentByLanguage('pay', 'stripe', lang)}`;
        }

        const alternateUrl = lang === DEFAULT_LANGUAGE
            ? `${SITE_URL}/pay${langPayTypeSegment}/`
            : `${SITE_URL}/${lang}/${langPaySegment}${langPayTypeSegment}/`;

        languageAlternates[lang] = alternateUrl;
    }

    return {
        ...baseMetadata,
        title,
        description,
        openGraph: {
            ...baseMetadata.openGraph,
            title,
            description,
            url: canonicalUrl,
            images: [
                {
                    ...mediaImageMetadata(imagePath, { width: 1200, height: 630 }),
                    alt: title,
                }
            ],
        },
        twitter: {
            ...baseMetadata.twitter,
            title,
            description,
            images: [imagePath],
        },
        alternates: {
            canonical: canonicalUrl,
            languages: languageAlternates,
            types: { 'text/markdown': getMarkdownPath(canonicalUrl) },
        },
    };
}

/**
 * Generate metadata for the Fractional CTO page
 */
export function generateFractionalAICTOPageMetadata(): Metadata {
    const title = 'Fractional CTO Services - Hire Kirill Markin as Your Part-Time CTO';
    const description = 'Professional fractional CTO services for startups and growing companies. Hire experienced CTO Kirill Markin on part-time basis for strategic leadership.';

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            // Note: Next.js doesn't support 'product' type natively, using 'website' as fallback
            // The actual 'product' type is set via 'other' field below as a workaround
            type: 'website',
            url: '/services/fractional-ai-cto-kirill-markin/',
            siteName: VCARD_DATA.fullName,
            images: [
                {
                    ...mediaImageMetadata('/services/fractional-ai-cto-meta.webp', { width: 1200, height: 630 }),
                    alt: `Fractional CTO Services by ${VCARD_DATA.fullName}`,
                }
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [resolveMediaUrl('/services/fractional-ai-cto-meta.webp')],
        },
        alternates: {
            canonical: '/services/fractional-ai-cto-kirill-markin/',
            types: { 'text/markdown': getMarkdownPath('/services/fractional-ai-cto-kirill-markin/') },
        },
        // Workaround for Next.js OpenGraph limitations: 
        // Set proper OpenGraph product type and properties via 'other' field
        // This ensures social media platforms get the correct product metadata
        other: {
            // OpenGraph product type (bypasses Next.js type restrictions)
            'og:type': 'product',

            // Product-specific OpenGraph properties
            'product:price:amount': '400',
            'product:price:currency': 'USD',
            'product:availability': 'in stock',
            'product:condition': 'new',
            'product:brand': VCARD_DATA.fullName,
            'product:retailer_item_id': 'fractional-ai-cto-service',

            // Business location metadata
            'business:contact_data:locality': 'Global',
            'business:contact_data:region': 'Remote',
            'business:contact_data:country_name': 'Worldwide',
        },
    };
}

/**
 * Generate metadata for the Mentorship page
 */
export function generateMentorshipPageMetadata(): Metadata {
    const title = 'AI Technical Mentorship - Expert Guidance for Founders & Engineers';
    const description = 'Get expert AI/LLM mentorship from Kirill Markin. Whether you\'re a founder building an AI product or an engineer transitioning into AI — avoid costly mistakes and move faster.';

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: 'website',
            url: '/services/mentorship/',
            siteName: VCARD_DATA.fullName,
            images: [
                {
                    ...mediaImageMetadata('/services/fractional-ai-cto-meta.webp', { width: 1200, height: 630 }),
                    alt: `AI Technical Mentorship by ${VCARD_DATA.fullName}`,
                }
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [resolveMediaUrl('/services/fractional-ai-cto-meta.webp')],
        },
        alternates: {
            canonical: '/services/mentorship/',
            types: { 'text/markdown': getMarkdownPath('/services/mentorship/') },
        },
        other: {
            'og:type': 'product',
            'product:price:amount': '240',
            'product:price:currency': 'USD',
            'product:availability': 'in stock',
            'product:condition': 'new',
            'product:brand': VCARD_DATA.fullName,
            'product:retailer_item_id': 'ai-technical-mentorship-service',
            'business:contact_data:locality': 'Global',
            'business:contact_data:region': 'Remote',
            'business:contact_data:country_name': 'Worldwide',
        },
    };
}

/**
 * Generate metadata for the Police Consulting page
 */
export function generatePolicePageMetadata(): Metadata {
    const title = 'Police Consulting - Strategic AI & Law Enforcement Technology';
    const description = 'Strategic AI and technology consulting for law enforcement. Secure, professional guidance for mission-critical police operations and advanced system implementation.';

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: 'website',
            url: '/services/police/',
            siteName: VCARD_DATA.fullName,
            images: [
                {
                    ...mediaImageMetadata('/services/police.webp', { width: 1200, height: 630 }),
                    alt: `Police Consulting Services by ${VCARD_DATA.fullName}`,
                }
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [resolveMediaUrl('/services/police.webp')],
        },
        alternates: {
            canonical: '/services/police/',
            types: { 'text/markdown': getMarkdownPath('/services/police/') },
        },
        other: {
            'og:type': 'product',
            'product:price:amount': '5000',
            'product:price:currency': 'USD',
            'product:availability': 'in stock',
            'product:condition': 'new',
            'product:brand': VCARD_DATA.fullName,
            'product:retailer_item_id': 'police-consulting-service',
            'business:contact_data:locality': 'Global',
            'business:contact_data:region': 'Remote',
            'business:contact_data:country_name': 'Worldwide',
        },
    };
}

/**
 * Generate metadata for the SAMO DANNI EOOD company page (English only, no Markdown route)
 */
export function generateSamoDanniEoodPageMetadata(): Metadata {
    const title = `${samoDanniEood.name} - Bulgarian Software Company by ${VCARD_DATA.fullName}`;
    const description = `${samoDanniEood.name} is a Bulgarian software company by ${VCARD_DATA.fullName}. It provides software engineering services to US and UK companies and builds open-source apps.`;
    const images = [
        {
            ...mediaImageMetadata(samoDanniEood.schemaLogoUrl, { width: 150, height: 150 }),
            alt: `${samoDanniEood.name} logo`,
        }
    ];

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: 'website',
            url: samoDanniEood.url,
            siteName: VCARD_DATA.fullName,
            locale: getLocaleForLanguage(DEFAULT_LANGUAGE),
            images,
        },
        twitter: {
            card: 'summary',
            title,
            description,
            images: [samoDanniEood.schemaLogoUrl],
        },
        alternates: {
            canonical: samoDanniEood.url,
        },
    };
}

/**
 * Generate metadata for the subscribe page
 * @returns Metadata object
 */
export function generateSubscribePageMetadata(): Metadata {
    const subscribeTranslations = getTranslation('subscribe', DEFAULT_LANGUAGE);
    const baseMetadata = getBaseMetadata(DEFAULT_LANGUAGE);

    const title = subscribeTranslations.metaTitle || subscribeTranslations.title;
    const description = subscribeTranslations.metaDescription || String(subscribeTranslations.description);

    const canonicalUrl = `${SITE_URL}/subscribe/`;

    return {
        ...baseMetadata,
        title,
        description,
        openGraph: {
            ...baseMetadata.openGraph,
            title,
            description,
            url: canonicalUrl,
            images: [
                {
                    ...mediaImageMetadata('/articles/preview-main.webp', { width: 1200, height: 630 }),
                    alt: title,
                }
            ],
        },
        twitter: {
            ...baseMetadata.twitter,
            title,
            description,
            images: [resolveMediaUrl('/articles/preview-main.webp')],
        },
        alternates: {
            canonical: canonicalUrl,
            types: { 'text/markdown': getMarkdownPath(canonicalUrl) },
        },
    };
} 
