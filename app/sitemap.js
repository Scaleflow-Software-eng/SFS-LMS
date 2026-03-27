
export default function sitemap() {
  const baseUrl = "https://mylanguageguru.com";
  const now = new Date();

  return [
    // Home Page
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },

    // Main Information Pages
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contactus`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/faqs`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/successstories`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/corporateprograms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/ambassadors`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/careers`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy-policies`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-condition`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },

    // Shop
    {
      url: `${baseUrl}/shop`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },

    // Courses Pages
    {
      url: `${baseUrl}/courses/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/courses/french`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/courses/german`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/courses/spanish`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/courses/japanese`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/courses/mandarian`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/courses/ilets`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },

    // Blogs
    {
      url: `${baseUrl}/blogs`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },

    // Resources Pages
    {
      url: `${baseUrl}/resources/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/french-grammar`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/french-vocabulary`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/french-pronunciation`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/delf-dalf-practice`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/tef-tcf-tests`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/german-grammar`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/german-vocabulary`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/german-phrases`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/testdaf-tests`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/goethe-practice`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/ielts-tests`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/ielts-writing`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/resources/spanish-materials`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },

    // Landing Pages - French
    {
      url: `${baseUrl}/landingpages/french`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/tef`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/tef`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/tcf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/delf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/dalf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/french-speaking-club`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/business-french`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/selfpaced/tef`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/selfpaced/tcf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/selfpaced/delf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/selfpaced/dalf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },

    // Landing Pages - German
    {
      url: `${baseUrl}/landingpages/german`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/german-complete`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/study-in-germany`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/testdaf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/goethe`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/live/business-german`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/selfpaced/testdaf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/selfpaced/goethe`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },

    // Landing Pages - IELTS
    {
      url: `${baseUrl}/landingpages/live/ielts`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/landingpages/selfpaced/ielts`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },

    // Landing Pages - Mandarin
    {
      url: `${baseUrl}/landingpages/mandarian`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },

    // Landing Pages - Kids Live Courses
    {
      url: `${baseUrl}/landingpages/kids/live/english`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/live/french`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/live/german`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/live/spanish`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/live/japanese`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/live/mandarin`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },

    // Landing Pages - Kids Self-Paced Courses
    {
      url: `${baseUrl}/landingpages/kids/selfpaced/english`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/selfpaced/french`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/selfpaced/german`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/selfpaced/spanish`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/selfpaced/japanese`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/landingpages/kids/selfpaced/mandarin`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },

    // Learning Paths
    {
      url: `${baseUrl}/learningpath/live`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/learningpath/selfpaced`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },

    // Tools & Utilities
    {
      url: `${baseUrl}/frenchcalculator`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/live-classes`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/schedule`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.5,
    },

    // Authentication Pages
    {
      url: `${baseUrl}/login`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/forget_password`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },

    // Enrollment Pages
    {
      url: `${baseUrl}/course-enroll`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/courseEnrollment`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ];
}