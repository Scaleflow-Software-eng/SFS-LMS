import React from "react";
import Header from "@/components/Common/Header";
import Footer from "@/components/Common/Footer";
import BlogDetail from "@/components/Blogs/[read]/BlogDetail";
import Script from "next/script";
import blogsDataJson from "@/components/BlogsContent/blogsData.json";
import teacherBlogsDataJson from "@/components/BlogsContent/teacherBlogData.json";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  // Check both blog data sources
  const allBlogs = [
    ...(blogsDataJson?.blogs || []),
    ...(teacherBlogsDataJson?.blogs || [])
  ];
  const blog = allBlogs.find(b => b.slug === slug);

  if (!blog) {
    return {
      title: "Blog Not Found | My Language Guru",
      description: "The blog post you're looking for doesn't exist."
    };
  }

  return {
    title: blog.seo_meta?.title || `${blog.title} | My Language Guru`,
    description: blog.seo_meta?.description || blog.excerpt,
    keywords: blog.tags || [],
    openGraph: {
      title: blog.seo_meta?.title || blog.title,
      description: blog.seo_meta?.description || blog.excerpt,
      images: [
        {
          url: blog.cover_image || "/assets/blog/default.jpg",
          width: 1200,
          height: 630,
          alt: blog.title,
        },
      ],
      type: "article",
      publishedTime: blog.date,
      authors: [blog.author],
      tags: blog.tags || [],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.seo_meta?.title || blog.title,
      description: blog.seo_meta?.description || blog.excerpt,
      images: [blog.cover_image || "/assets/blog/default.jpg"],
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/blogs/${slug}`,
    },
  };
}

export async function generateStaticParams() {
  // Generate static paths for all blogs at build time (from both sources)
  const allBlogs = [
    ...(blogsDataJson?.blogs || []),
    ...(teacherBlogsDataJson?.blogs || [])
  ];
  return allBlogs.map((blog) => ({
    slug: blog.slug,
  }));
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  // Check both blog data sources
  const allBlogs = [
    ...(blogsDataJson?.blogs || []),
    ...(teacherBlogsDataJson?.blogs || [])
  ];
  const blog = allBlogs.find(b => b.slug === slug);

  const structuredData = blog ? {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": blog.title,
    "description": blog.excerpt,
    "image": blog.cover_image || "/assets/blog/default.jpg",
    "datePublished": blog.date,
    "author": {
      "@type": "Organization",
      "name": blog.author
    },
    "publisher": {
      "@type": "Organization",
      "name": "My Language Guru",
      "logo": {
        "@type": "ImageObject",
        "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/assets/LogoM.png`
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://mylanguageguru.com'}/blogs/${slug}`
    }
  } : null;

  return (
    <>
      {structuredData && (
        <Script
          id="blog-post-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <div>
        <Header />
        <main className="pt-16">
          <BlogDetail slug={slug} />
        </main>
        <Footer />
      </div>
    </>
  );
}

