import { GoogleGenAI } from '@google/genai';

export interface ViralTitleOption {
  title: string;
  charCount: number;
  curiosityScore: number;
  intent: string;
}

export interface AiSeoAdvisorResult {
  seedTopic: string;
  language: 'en' | 'am';
  niche: string;
  titles: ViralTitleOption[];
  keywords: string[];
  longTailQuestions: string[];
  socialHashtags: string[];
  telegramPost: string;
  thumbnailPrompt: string;
  seoImageFilename: string;
  structuredOutline: {
    suggestedCategory: string;
    suggestedExcerpt: string;
    markdownOutline: string;
    sections: { heading: string; points: string[] }[];
  };
}

export interface GenerateAdvisorParams {
  seedTopic: string;
  language?: 'en' | 'am';
  niche?: string;
  tone?: string;
}

/**
 * Built-in High-Performance Algorithmic SEO & Viral Content Fallback Generator
 * Produces crisp, professional output strictly matching user rules even without an API key!
 */
const generateAlgorithmicFallback = (
  topic: string,
  lang: 'en' | 'am' = 'en',
  niche: string = 'business_finance'
): AiSeoAdvisorResult => {
  const cleanTopic = topic.trim() || 'Nextpass AI Finance';
  const slug = cleanTopic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'nextpass-article';

  if (lang === 'am') {
    // Amharic Algorithmic Generation
    const amTitles: ViralTitleOption[] = [
      {
        title: `${cleanTopic}፡ በ2027 ማወቅ ያለብዎት 5 ቁልፍ እውነታዎች`,
        charCount: `${cleanTopic}፡ በ2027 ማወቅ ያለብዎት 5 ቁልፍ እውነታዎች`.length,
        curiosityScore: 98,
        intent: 'ከፍተኛ የፍለጋ ፍላጎት (High Intent)',
      },
      {
        title: `${cleanTopic} አጠቃቀምና አዳዲስ ሚስጥራዊ አማራጮች`,
        charCount: `${cleanTopic} አጠቃቀምና አዳዲስ ሚስጥራዊ አማራጮች`.length,
        curiosityScore: 95,
        intent: 'የተጠቃሚ መመሪያ (How-To Guide)',
      },
      {
        title: `${cleanTopic} ለምን በኢትዮጵያ ተወዳጅ ሆነ? ሙሉ ዳሰሳ`,
        charCount: `${cleanTopic} ለምን በኢትዮጵያ ተወዳጅ ሆነ? ሙሉ ዳሰሳ`.length,
        curiosityScore: 94,
        intent: 'አዝማሚያና ዜና (Trending News)',
      },
      {
        title: `${cleanTopic}ን ተጠቅመው ገቢዎን እንዴት እንደሚያሳድጉ?`,
        charCount: `${cleanTopic}ን ተጠቅመው ገቢዎን እንዴት እንደሚያሳድጉ?`.length,
        curiosityScore: 97,
        intent: 'ከፍተኛ የገቢ ዕድል (High CPM Finance)',
      },
      {
        title: `የ2027 የ${cleanTopic} ይፋዊ መመሪያና ዝርዝር መረጃ`,
        charCount: `የ2027 የ${cleanTopic} ይፋዊ መመሪያና ዝርዝር መረጃ`.length,
        curiosityScore: 92,
        intent: 'ይፋዊ መረጃ (Official Audit)',
      },
    ].filter((t) => t.charCount <= 62);

    return {
      seedTopic: cleanTopic,
      language: 'am',
      niche,
      titles: amTitles,
      keywords: [
        cleanTopic,
        `${cleanTopic} ኢትዮጵያ`,
        `${cleanTopic} apk download`,
        `${cleanTopic} አጠቃቀም`,
        `${cleanTopic} ጥቅሞች`,
        'ዲጂታል ፋይናንስ ኢትዮጵያ',
        'የAI ቴክኖሎጂ አጠቃቀም',
        'Nextpass ቴክኖሎጂ',
      ],
      longTailQuestions: [
        `${cleanTopic} በስልክ እንዴት ማውረድና መጠቀም ይቻላል?`,
        `${cleanTopic} በኢትዮጵያ ውስጥ ደህንነቱ አስተማማኝ ነው ወይ?`,
        `በ2027 የ${cleanTopic} አዳዲስ ማሻሻያዎች ምንድን ናቸው?`,
        `${cleanTopic}ን ከባንክ ሂሳብ ጋር እንዴት ማገናኘት ይቻላል?`,
      ],
      socialHashtags: [
        '#Nextpass',
        '#EthiopiaTech',
        '#FintechEthiopia',
        '#Telebirr',
        '#AITools',
        '#StartupEthiopia',
        '#HabeshaTech',
      ],
      telegramPost: `🔥 **የ2027 የ${cleanTopic} ይፋዊ መመሪያና አዳዲስ መረጃዎች** 🔥\n\nስለ ${cleanTopic} ማወቅ ያለብዎትን ሙሉ ዝርዝር መረጃና አጠቃቀም በአንድ ቦታ አዘጋጅተንልዎታል።\n\n📌 **ዋና ዋና ነጥቦች:**\n• ፈጣንና አስተማማኝ አጠቃቀም\n• የደህንነትና የፋይናንስ ጥበቃ\n• በ2027 የተጨመሩ አዳዲስ አማራጮች\n\n👇 **ሙሉውን ጽሑፍ በNextpass ድረ-ገጽ ያንብቡ:**\nhttps://nextpass.pages.dev/post/${slug}\n\n#Nextpass #Ethiopia #TechNews`,
      thumbnailPrompt: `Editorial 16:9 cinematic illustration for an article about "${cleanTopic}" in Ethiopia. Warm terracotta and cream background tones, modern digital finance interfaces, glowing data nodes, clean typography, 4K resolution, photorealistic studio lighting.`,
      seoImageFilename: `${slug}-2027-guide.jpg`,
      structuredOutline: {
        suggestedCategory: niche,
        suggestedExcerpt: `ስለ ${cleanTopic} አጠቃቀም፣ የደህንነት አማራጮች እና በ2027 የተካተቱ አዳዲስ ፋይናንሳዊና ቴክኖሎጂያዊ መፍትሔዎችን የያዘ የተሟላ መመሪያ።`,
        markdownOutline: `## መግቢያ\n${cleanTopic} በኢትዮጵያና በቀጠናው ዲጂታል ኢኮኖሚ ውስጥ እያሳደረ ያለውን ተጽዕኖና አጠቃላይ ዳራ ያብራሩ።\n\n## 1. የ${cleanTopic} ዋና ዋና ገጽታዎችና ጥቅሞች\n* ፈጣንና አስተማማኝ የግብይትና የአገልግሎት አማራጮች\n* የቅርብ ጊዜ ቴክኖሎጂ ውህደት\n* ለተጠቃሚዎች የሚሰጠው የገንዘብና ጊዜ ቆጣቢነት\n\n## 2. በ2027 የተጨመሩ አዳዲስ ማሻሻያዎች\n* የተጠናከረ የደህንነትና የባዮሜትሪክ ጥበቃ\n* የቀለለ የተጠቃሚ በይነገጽ (User Interface)\n\n## 3. እንዴት መጠቀም እንደሚቻል ደረጃ በደረጃ\n* መተግበሪያውን ማውረድና መመዝገብ\n* ማረጋገጫና የደህንነት ማስተካከያዎች\n\n## ማጠቃለያና ምክረ-ሀሳብ\nተጠቃሚዎች ከ${cleanTopic} ከፍተኛ ጥቅም እንዲያገኙ የሚረዱ ተግባራዊ ምክሮች።`,
        sections: [
          { heading: 'መግቢያ', points: ['የገበያ ሁኔታ', 'የተጠቃሚዎች ፍላጎት', 'የቴክኖሎጂ አስፈላጊነት'] },
          { heading: 'ዋና ጥቅሞች', points: ['ፈጣን ግብይት', 'ዝቅተኛ ክፍያ', 'የተሟላ አስተማማኝነት'] },
          { heading: 'የደህንነት መመሪያዎች', points: ['የይለፍ ቃል ጥበቃ', 'ባለ ሁለት ደረጃ ማረጋገጫ'] },
          { heading: 'ማጠቃለያ', points: ['ቀጣይ እርምጃዎች', 'የNextpass ምክረ-ሀሳቦች'] },
        ],
      },
    };
  }

  // English Algorithmic Generation
  const enTitles: ViralTitleOption[] = [
    {
      title: `${cleanTopic}: The 2027 Breakdown You Need to Read`,
      charCount: `${cleanTopic}: The 2027 Breakdown You Need to Read`.length,
      curiosityScore: 98,
      intent: 'High CPM Commercial Intent',
    },
    {
      title: `How ${cleanTopic} Is Changing Everything in 2027`,
      charCount: `How ${cleanTopic} Is Changing Everything in 2027`.length,
      curiosityScore: 96,
      intent: 'High CTR Viral Curiosity',
    },
    {
      title: `${cleanTopic}: Complete Architecture & Setup Guide`,
      charCount: `${cleanTopic}: Complete Architecture & Setup Guide`.length,
      curiosityScore: 94,
      intent: 'Search Authority & Evergreen',
    },
    {
      title: `The Truth About ${cleanTopic}: Hidden Risks & Pros`,
      charCount: `The Truth About ${cleanTopic}: Hidden Risks & Pros`.length,
      curiosityScore: 95,
      intent: 'Contrarian Click-Through',
    },
    {
      title: `Top 5 Ways to Master ${cleanTopic} for Maximum ROI`,
      charCount: `Top 5 Ways to Master ${cleanTopic} for Maximum ROI`.length,
      curiosityScore: 92,
      intent: 'Financial & Growth Intent',
    },
  ].filter((t) => t.charCount <= 62);

  return {
    seedTopic: cleanTopic,
    language: 'en',
    niche,
    titles: enTitles,
    keywords: [
      cleanTopic,
      `${cleanTopic} tutorial`,
      `${cleanTopic} review 2027`,
      `${cleanTopic} pricing and features`,
      `${cleanTopic} alternatives`,
      'best ai tools for finance',
      'startup growth blueprint',
      'nextpass tech guide',
    ],
    longTailQuestions: [
      `What is the best way to get started with ${cleanTopic}?`,
      `How does ${cleanTopic} compare to major alternatives in 2027?`,
      `Is ${cleanTopic} safe and compliant for enterprise deployments?`,
      `Can you integrate ${cleanTopic} into existing mobile workflows?`,
    ],
    socialHashtags: [
      '#Nextpass',
      '#Fintech',
      '#ArtificialIntelligence',
      '#MakeMoneyOnline',
      '#StartupGuides',
      '#TechNews',
      '#ProductivityHacks',
    ],
    telegramPost: `🚀 **${cleanTopic}: 2027 Deep-Dive & Executive Strategy**\n\nLooking to master ${cleanTopic} without the fluff? Our software architects and finance analysts published a complete audited breakdown on Nextpass.\n\n⚡ **What you will learn:**\n• Core architecture and real-world benchmarks\n• Common pitfalls to avoid before deployment\n• Proven monetization & ROI strategies\n\n👉 **Read the full guide on Nextpass:**\nhttps://nextpass.pages.dev/post/${slug}\n\n#Tech #AI #Fintech #Nextpass`,
    thumbnailPrompt: `Editorial 16:9 minimalist 3D editorial mockup for an article about "${cleanTopic}". Warm terracotta accents (#D97757), sleek sand and charcoal surfaces, glowing data charts, clean typography, hyper-detailed render, 8K wallpaper aesthetic.`,
    seoImageFilename: `${slug}-executive-guide-2027.jpg`,
    structuredOutline: {
      suggestedCategory: niche,
      suggestedExcerpt: `Comprehensive architectural breakdown of ${cleanTopic}. Discover essential benchmarks, security verification, and practical monetization strategies for 2027.`,
      markdownOutline: `## Executive Overview\nProvide a high-impact synthesis of why ${cleanTopic} is dominating technical and financial conversations in 2027.\n\n## 1. Core Technical Capabilities & Benchmarks\n* Primary architectural advantages and speed gains\n* Security guarantees and cryptographic auditing\n* Seamless cross-platform mobile and web integration\n\n## 2. Key Industry Applications & Real-World Use Cases\n* Enterprise workflow acceleration and cost reduction\n* Micro-finance and settlement automations\n\n## 3. Step-by-Step Implementation Guide\n* Prerequisites and deployment checklist\n* Configuration best practices and performance tuning\n\n## Strategic Takeaways & Next Steps\nActionable advice for founders, developers, and finance leaders adopting ${cleanTopic}.`,
      sections: [
        { heading: 'Executive Overview', points: ['Market dynamics', 'Why this matters now', 'Key challenges solved'] },
        { heading: 'Architectural Analysis', points: ['Core performance', 'Reliability benchmarks', 'Zero-trust security'] },
        { heading: 'Step-by-Step Setup', points: ['Installation steps', 'Key configurations', 'Production checklist'] },
        { heading: 'Final Recommendation', points: ['Who should adopt', 'Estimated ROI', 'Nextpass verdict'] },
      ],
    },
  };
};

/**
 * Generate viral titles, keywords, hashtags, thumbnail prompts, and outlines using Gemini API or fallback
 */
export const generateAiSeoPlan = async (
  params: GenerateAdvisorParams
): Promise<AiSeoAdvisorResult> => {
  const seedTopic = (params.seedTopic || '').trim();
  const lang = params.language || 'en';
  const niche = params.niche || 'business_finance';
  const tone = params.tone || 'High-CTR Editorial';

  if (!seedTopic) {
    return generateAlgorithmicFallback('Nextpass Tech Hub', lang, niche);
  }

  // 1. Attempt Google Gemini API generation if key is present
  const apiKey =
    ((import.meta.env?.VITE_GEMINI_API_KEY as string | undefined) || '').trim() ||
    ((typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || '').trim();

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `You are an elite AdTech SEO Strategist and Viral Content Architect.
Generate a complete, high-CPM, viral SEO content plan for this topic:
Topic: "${seedTopic}"
Target Language: "${lang === 'am' ? 'Amharic (አማርኛ)' : 'English'}"
Niche: "${niche}"
Tone: "${tone}"

CRITICAL RULES:
1. Provide 5 Viral Titles: Each MUST BE strictly under 62 characters! Score each title out of 100 for curiosity & search intent.
2. 8 High-Volume Search Keywords and 4 Long-Tail Google Questions.
3. 6 Viral Hashtags and a formatted, engaging Telegram channel broadcast post with emojis and link placeholder.
4. 16:9 Thumbnail image prompt (mentioning warm terracotta #D97757 and editorial aesthetic) and an SEO image filename (e.g. topic-guide-2027.jpg).
5. Structured blog outline: suggested category, 160-char excerpt, and a full Markdown outline with ## Headings and bullet points.

Respond ONLY with valid JSON in this exact structure:
{
  "titles": [
    { "title": "...", "charCount": 45, "curiosityScore": 98, "intent": "High CPM Commercial Intent" }
  ],
  "keywords": ["..."],
  "longTailQuestions": ["..."],
  "socialHashtags": ["..."],
  "telegramPost": "...",
  "thumbnailPrompt": "...",
  "seoImageFilename": "...",
  "structuredOutline": {
    "suggestedCategory": "${niche}",
    "suggestedExcerpt": "...",
    "markdownOutline": "## ...",
    "sections": [
      { "heading": "...", "points": ["...", "..."] }
    ]
  }
}`;

      const res = await ai.models.generateContent({
        model: 'gemini-helium',
        contents: prompt,
      });

      const responseText = res.text || '';
      // Clean possible markdown code fences
      const cleanedJson = responseText
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();

      const parsed = JSON.parse(cleanedJson);

      if (parsed && Array.isArray(parsed.titles) && parsed.titles.length > 0) {
        return {
          seedTopic,
          language: lang,
          niche,
          titles: parsed.titles.map((t: any) => ({
            title: String(t.title || '').substring(0, 62),
            charCount: String(t.title || '').substring(0, 62).length,
            curiosityScore: Number(t.curiosityScore) || 95,
            intent: String(t.intent || 'High Search Intent'),
          })),
          keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
          longTailQuestions: Array.isArray(parsed.longTailQuestions) ? parsed.longTailQuestions : [],
          socialHashtags: Array.isArray(parsed.socialHashtags) ? parsed.socialHashtags : [],
          telegramPost: String(parsed.telegramPost || ''),
          thumbnailPrompt: String(parsed.thumbnailPrompt || ''),
          seoImageFilename: String(parsed.seoImageFilename || 'seo-discover-thumbnail.jpg'),
          structuredOutline: {
            suggestedCategory: parsed.structuredOutline?.suggestedCategory || niche,
            suggestedExcerpt: parsed.structuredOutline?.suggestedExcerpt || '',
            markdownOutline: parsed.structuredOutline?.markdownOutline || '',
            sections: Array.isArray(parsed.structuredOutline?.sections)
              ? parsed.structuredOutline.sections
              : [],
          },
        };
      }
    } catch (err) {
      console.warn('Gemini API call failed, seamlessly using built-in algorithmic engine:', err);
    }
  }

  // 2. High-Fidelity Algorithmic Fallback
  return generateAlgorithmicFallback(seedTopic, lang, niche);
};
