import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Book, Video, Newspaper, Mic, User, GraduationCap, ExternalLink, Filter, ArrowLeft, BookOpen } from "lucide-react";
import type { Resource, ResourceType, ResourceCategory } from "@/types";

export function ResourcesPage() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<ResourceType | "all">("all");
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | "all">("all");

  // Curated resources about goal achievement
  const resources: Resource[] = [
    // Books
    {
      id: "res_1",
      type: "book",
      category: "productivity",
      title: "Atomic Habits",
      author: "James Clear",
      description: "Learn how tiny changes can lead to remarkable results. This book provides a proven framework for improving every day through the science of habits.",
      url: "https://www.amazon.com/Atomic-Habits-Proven-Build-Break/dp/0735211299",
      imageUrl: "",
      featured: true,
      tags: ["habits", "productivity", "self-improvement"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_2",
      type: "book",
      category: "mindset",
      title: "Mindset: The New Psychology of Success",
      author: "Carol S. Dweck",
      description: "Discover the power of a growth mindset and how changing the way you think can unlock your potential.",
      url: "https://www.amazon.com/Mindset-Psychology-Carol-S-Dweck/dp/0345472322",
      imageUrl: "",
      featured: true,
      tags: ["mindset", "psychology", "growth"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_3",
      type: "book",
      category: "productivity",
      title: "The 7 Habits of Highly Effective People",
      author: "Stephen Covey",
      description: "A holistic, principle-centered approach for solving personal and professional problems.",
      url: "https://www.amazon.com/Habits-Highly-Effective-People-Powerful/dp/1982137274",
      imageUrl: "",
      featured: true,
      tags: ["effectiveness", "leadership", "habits"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_4",
      type: "book",
      category: "business",
      title: "The Compound Effect",
      author: "Darren Hardy",
      description: "Small, smart choices + consistency + time = radical difference. Master the principle of compound growth.",
      url: "https://www.amazon.com/Compound-Effect-Darren-Hardy/dp/159315724X",
      imageUrl: "",
      featured: false,
      tags: ["success", "habits", "consistency"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_5",
      type: "book",
      category: "mindset",
      title: "Think and Grow Rich",
      author: "Napoleon Hill",
      description: "The classic guide to wealth and success based on studying successful individuals like Andrew Carnegie and Henry Ford.",
      url: "https://www.amazon.com/Think-Grow-Rich-Landmark-Bestseller/dp/1585424331",
      imageUrl: "",
      featured: false,
      tags: ["wealth", "mindset", "success"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_15",
      type: "book",
      category: "productivity",
      title: "Deep Work",
      author: "Cal Newport",
      description: "Rules for focused success in a distracted world. Learn to cultivate a deep work ethic and produce at an elite level.",
      url: "https://www.amazon.com/Deep-Work-Focused-Success-Distracted/dp/1455586692",
      imageUrl: "",
      featured: false,
      tags: ["focus", "productivity", "concentration"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_16",
      type: "book",
      category: "mindset",
      title: "The Power of Now",
      author: "Eckhart Tolle",
      description: "A guide to spiritual enlightenment and living in the present moment for personal transformation.",
      url: "https://www.amazon.com/Power-Now-Guide-Spiritual-Enlightenment/dp/1577314808",
      imageUrl: "",
      featured: false,
      tags: ["mindfulness", "spirituality", "presence"],
      createdAt: new Date().toISOString(),
    },

    // Articles
    {
      id: "res_6",
      type: "article",
      category: "productivity",
      title: "The Science of Habit Formation",
      author: "James Clear",
      description: "A comprehensive guide to understanding how habits work and how to build better ones.",
      url: "https://jamesclear.com/habits",
      imageUrl: "",
      featured: false,
      tags: ["habits", "science", "behavior"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_7",
      type: "article",
      category: "mindset",
      title: "The Power of Visualization in Sports",
      author: "Psychology Today",
      description: "Research-backed techniques for using mental imagery to achieve your goals.",
      url: "https://www.psychologytoday.com/us/blog/the-athletes-way/201511/visualization-techniques-athletes",
      imageUrl: "",
      featured: false,
      tags: ["visualization", "mental-imagery", "goals"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_17",
      type: "article",
      category: "productivity",
      title: "How to Set Better Goals",
      author: "Harvard Business Review",
      description: "Evidence-based strategies for setting and achieving meaningful goals in work and life.",
      url: "https://hbr.org/2023/01/how-to-set-better-goals",
      imageUrl: "",
      featured: false,
      tags: ["goal-setting", "strategy", "achievement"],
      createdAt: new Date().toISOString(),
    },

    // Historical Figures
    {
      id: "res_8",
      type: "figure",
      category: "business",
      title: "Benjamin Franklin",
      author: "",
      description: "Master of self-improvement who tracked 13 virtues daily. Created a systematic approach to personal development that influenced goal-setting for centuries.",
      url: "https://en.wikipedia.org/wiki/Benjamin_Franklin#Virtue,_religion,_and_personal_beliefs",
      imageUrl: "",
      featured: true,
      tags: ["self-improvement", "tracking", "virtues"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_9",
      type: "figure",
      category: "spirituality",
      title: "Marcus Aurelius",
      author: "",
      description: "Roman Emperor and Stoic philosopher who practiced daily reflection through his journal 'Meditations.' Emphasized self-discipline and living according to nature.",
      url: "https://en.wikipedia.org/wiki/Marcus_Aurelius",
      imageUrl: "",
      featured: true,
      tags: ["stoicism", "reflection", "philosophy"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_10",
      type: "figure",
      category: "general",
      title: "Abraham Lincoln",
      author: "",
      description: "Self-educated lawyer who became president through relentless goal pursuit and lifelong learning. Known for his daily reading habit and personal growth.",
      url: "https://en.wikipedia.org/wiki/Abraham_Lincoln",
      imageUrl: "",
      featured: false,
      tags: ["perseverance", "learning", "leadership"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_11",
      type: "figure",
      category: "health",
      title: "Bruce Lee",
      author: "",
      description: "Martial artist and philosopher who kept detailed goal journals. Famous for his written goals: 'I will be the first highest paid Oriental superstar in the United States.'",
      url: "https://brucelee.com/podcast-blog/2019/1/23/73-the-goal-setting-secret-of-bruce-lee",
      imageUrl: "",
      featured: false,
      tags: ["goals", "discipline", "martial-arts"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_12",
      type: "figure",
      category: "business",
      title: "Jim Rohn",
      author: "",
      description: "Motivational speaker who popularized goal-setting and personal development. Taught: 'You are the average of the five people you spend the most time with.'",
      url: "https://www.jimrohn.com/",
      imageUrl: "",
      featured: false,
      tags: ["motivation", "goals", "personal-development"],
      createdAt: new Date().toISOString(),
    },

    // Videos/Courses
    {
      id: "res_13",
      type: "video",
      category: "productivity",
      title: "The Science of Setting & Achieving Goals",
      author: "Andrew Huberman",
      description: "Stanford neuroscientist explains the science behind goal-setting and provides actionable protocols for achievement.",
      url: "https://www.youtube.com/watch?v=CrtR12PBKb0",
      imageUrl: "",
      featured: true,
      tags: ["neuroscience", "goal-setting", "science"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_14",
      type: "course",
      category: "general",
      title: "The Science of Well-Being",
      author: "Yale University - Prof. Laurie Santos",
      description: "Free course on the science of happiness and building better habits. One of the most popular online courses ever with 4+ million enrollments.",
      url: "https://www.coursera.org/learn/the-science-of-well-being",
      imageUrl: "",
      featured: true,
      tags: ["happiness", "well-being", "science"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_18",
      type: "podcast",
      category: "productivity",
      title: "The Tim Ferriss Show",
      author: "Tim Ferriss",
      description: "Interviews with world-class performers to extract tactics, tools, and routines you can use. Focus on goal achievement and optimization.",
      url: "https://tim.blog/podcast/",
      imageUrl: "",
      featured: false,
      tags: ["productivity", "success", "interviews"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "res_19",
      type: "video",
      category: "mindset",
      title: "The Power of Belief - Mindset & Success",
      author: "TEDx Talks - Eduardo Briceño",
      description: "How the growth mindset creates motivation and productivity in business, education, and sports.",
      url: "https://www.youtube.com/watch?v=pN34FNbOKXc",
      imageUrl: "",
      featured: false,
      tags: ["growth-mindset", "motivation", "ted"],
      createdAt: new Date().toISOString(),
    },
  ];

  const filteredResources = resources.filter((resource) => {
    if (selectedType !== "all" && resource.type !== selectedType) return false;
    if (selectedCategory !== "all" && resource.category !== selectedCategory) return false;
    return true;
  });

  const featuredResources = filteredResources.filter((r) => r.featured);
  const otherResources = filteredResources.filter((r) => !r.featured);

  const getIcon = (type: ResourceType) => {
    switch (type) {
      case "book":
        return <Book size={20} />;
      case "article":
        return <Newspaper size={20} />;
      case "video":
        return <Video size={20} />;
      case "podcast":
        return <Mic size={20} />;
      case "figure":
        return <User size={20} />;
      case "course":
        return <GraduationCap size={20} />;
    }
  };

  const getTypeColor = (type: ResourceType) => {
    switch (type) {
      case "book":
        return "bg-blue-100 text-blue-800";
      case "article":
        return "bg-green-100 text-green-800";
      case "video":
        return "bg-red-100 text-red-800";
      case "podcast":
        return "bg-purple-100 text-purple-800";
      case "figure":
        return "bg-yellow-100 text-yellow-800";
      case "course":
        return "bg-indigo-100 text-indigo-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/")} variant="ghost" size="sm">
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <BookOpen size={24} className="text-blue-600" />
                  Resources
                </h1>
                <p className="text-sm text-muted-foreground">
                  {resources.length} curated resources to help you achieve your goals
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* Filters */}
        <div className="mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Filter size={16} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedType === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("all")}
            >
              All
            </Button>
            <Button
              variant={selectedType === "book" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("book")}
            >
              <Book size={14} className="sm:mr-1" />
              <span className="hidden sm:inline">Books</span>
            </Button>
            <Button
              variant={selectedType === "article" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("article")}
            >
              <Newspaper size={14} className="sm:mr-1" />
              <span className="hidden sm:inline">Articles</span>
            </Button>
            <Button
              variant={selectedType === "figure" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("figure")}
            >
              <User size={14} className="sm:mr-1" />
              <span className="hidden sm:inline">Figures</span>
            </Button>
            <Button
              variant={selectedType === "course" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("course")}
            >
              <GraduationCap size={14} className="sm:mr-1" />
              <span className="hidden sm:inline">Courses</span>
            </Button>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          <span className="text-sm font-medium text-gray-700">Category:</span>
          {["all", "productivity", "mindset", "health", "spirituality", "business", "general"].map(
            (cat) => (
              <Badge
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setSelectedCategory(cat as ResourceCategory | "all")}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Badge>
            )
          )}
        </div>

        {/* Featured Resources */}
        {featuredResources.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Featured</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredResources.map((resource) => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge className={getTypeColor(resource.type)}>
                        <span className="flex items-center gap-1">
                          {getIcon(resource.type)}
                          {resource.type}
                        </span>
                      </Badge>
                      {resource.url && (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}
                    </div>
                    <CardTitle className="text-xl">{resource.title}</CardTitle>
                    {resource.author && (
                      <CardDescription className="text-sm">by {resource.author}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-3">{resource.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {resource.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Other Resources */}
        {otherResources.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">All Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherResources.map((resource) => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge className={getTypeColor(resource.type)}>
                        <span className="flex items-center gap-1">
                          {getIcon(resource.type)}
                          {resource.type}
                        </span>
                      </Badge>
                      {resource.url && (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}
                    </div>
                    <CardTitle className="text-xl">{resource.title}</CardTitle>
                    {resource.author && (
                      <CardDescription className="text-sm">by {resource.author}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-3">{resource.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {resource.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {filteredResources.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No resources found for the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
