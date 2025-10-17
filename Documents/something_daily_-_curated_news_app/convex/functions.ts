import { query, mutation, internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getStoriesByCategory = query({
  args: { category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")) },
  handler: async (ctx, args) => {
    // First try to get fresh stories from cache (last 24 hours)
    const recentStories = await ctx.db
      .query("stories")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .filter((q) => q.gt(q.field("publishedAt"), Date.now() - 24 * 60 * 60 * 1000))
      .order("desc")
      .take(10);
    
    if (recentStories.length >= 4) {
      const shuffled = recentStories.sort(() => Math.random() - 0.5);
      return shuffled.slice(0, 4);
    }

    // Fallback to all stories if not enough recent ones
    const allStories = await ctx.db
      .query("stories")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .order("desc")
      .take(10);
    
    const shuffled = allStories.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 4);
  },
});

export const getSeededStoriesByCategory = internalQuery({
  args: { category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")) },
  handler: async (ctx, args) => {
    const stories = await ctx.db
      .query("stories")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .order("desc")
      .take(10);
    
    const shuffled = stories.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 4);
  },
});

export const getStoryById = query({
  args: { storyId: v.id("stories") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.storyId);
  },
});

export const upsertStory = internalMutation({
  args: {
    title: v.string(),
    summary: v.string(),
    url: v.string(),
    category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")),
    source: v.string(),
    publishedAt: v.number(),
    imageUrl: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, args) => {
    // Check if story already exists by URL
    const existing = await ctx.db
      .query("stories")
      .filter((q) => q.eq(q.field("url"), args.url))
      .first();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("stories", args);
  },
});

export const saveStory = mutation({
  args: { storyId: v.id("stories") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to save stories");
    }

    // Check if already saved
    const existing = await ctx.db
      .query("saved_stories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("storyId"), args.storyId))
      .first();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("saved_stories", {
      userId,
      storyId: args.storyId,
      savedAt: Date.now(),
    });
  },
});

export const getSavedStories = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const savedStories = await ctx.db
      .query("saved_stories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    const stories = [];
    for (const saved of savedStories) {
      const story = await ctx.db.get(saved.storyId);
      if (story) {
        stories.push({ ...story, savedAt: saved.savedAt });
      }
    }

    return stories;
  },
});

export const trackCategoryView = mutation({
  args: { category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return;
    }

    const existing = await ctx.db
      .query("user_stats")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("category"), args.category))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        viewCount: existing.viewCount + 1,
        lastViewedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("user_stats", {
        userId,
        category: args.category,
        viewCount: 1,
        lastViewedAt: Date.now(),
      });
    }
  },
});

export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("user_stats")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const refreshStories = mutation({
  args: { category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")) },
  handler: async (ctx, args) => {
    // This will trigger the action to fetch fresh stories
    return { success: true, category: args.category };
  },
});

// Seed function to populate the database with mock stories
export const seedStories = mutation({
  args: {},
  handler: async (ctx) => {
    const mockStories = [
      // Sweet stories
      {
        title: "Local Library Cat Becomes Honorary Librarian After 5 Years of Service",
        summary: "Whiskers the cat has been officially recognized for helping visitors feel welcome and reducing stress during study sessions.",
        url: "https://www.npr.org/sections/animals",
        category: "sweet" as const,
        source: "NPR",
        publishedAt: Date.now() - 86400000, // 1 day ago
        imageUrl: null,
      },
      {
        title: "Teenager Creates App to Help Elderly Neighbors with Grocery Shopping",
        summary: "16-year-old Maya developed a simple app that connects seniors with local volunteers for grocery runs and errands.",
        url: "https://www.goodnewsnetwork.org/category/inspiring/",
        category: "sweet" as const,
        source: "Good News Network",
        publishedAt: Date.now() - 172800000, // 2 days ago
        imageUrl: null,
      },
      {
        title: "Community Garden Feeds 200 Families, Brings Neighbors Together",
        summary: "What started as an empty lot has become a thriving garden that provides fresh produce and builds lasting friendships.",
        url: "https://www.washingtonpost.com/lifestyle/food/",
        category: "sweet" as const,
        source: "Washington Post",
        publishedAt: Date.now() - 259200000, // 3 days ago
        imageUrl: null,
      },
      {
        title: "Dog Rescue Celebrates 1000th Successful Adoption",
        summary: "Paws & Hearts Rescue reached a major milestone this week, finding loving homes for their 1000th rescued dog.",
        url: "https://www.humanesociety.org/news",
        category: "sweet" as const,
        source: "Humane Society",
        publishedAt: Date.now() - 345600000, // 4 days ago
        imageUrl: null,
      },
      {
        title: "Teacher's Creative Math Lessons Go Viral, Inspire Educators Worldwide",
        summary: "Ms. Johnson's innovative approach to teaching fractions using pizza and music has captured hearts across social media.",
        url: "https://www.edweek.org/teaching-learning",
        category: "sweet" as const,
        source: "Education Week",
        publishedAt: Date.now() - 432000000, // 5 days ago
        imageUrl: null,
      },

      // Serious stories
      {
        title: "Global Climate Summit Reaches Historic Agreement on Carbon Reduction",
        summary: "195 countries commit to ambitious new targets for reducing greenhouse gas emissions by 2030.",
        url: "https://www.reuters.com/business/environment/",
        category: "serious" as const,
        source: "Reuters",
        publishedAt: Date.now() - 86400000,
        imageUrl: null,
      },
      {
        title: "Federal Reserve Announces Interest Rate Decision Amid Economic Uncertainty",
        summary: "Central bank maintains current rates while signaling potential changes based on inflation data.",
        url: "https://www.ft.com/us-economy",
        category: "serious" as const,
        source: "Financial Times",
        publishedAt: Date.now() - 172800000,
        imageUrl: null,
      },
      {
        title: "International Trade Negotiations Enter Critical Phase",
        summary: "Major economies work to resolve ongoing disputes that have affected global supply chains.",
        url: "https://www.wsj.com/news/world",
        category: "serious" as const,
        source: "Wall Street Journal",
        publishedAt: Date.now() - 259200000,
        imageUrl: null,
      },
      {
        title: "Healthcare Reform Bill Advances Through Legislative Process",
        summary: "Proposed changes to healthcare system face debate as lawmakers consider long-term implications.",
        url: "https://apnews.com/hub/health",
        category: "serious" as const,
        source: "Associated Press",
        publishedAt: Date.now() - 345600000,
        imageUrl: null,
      },
      {
        title: "Cybersecurity Experts Warn of Increasing Digital Threats",
        summary: "New report highlights growing sophistication of cyber attacks targeting critical infrastructure.",
        url: "https://www.nytimes.com/section/technology/cybersecurity",
        category: "serious" as const,
        source: "New York Times",
        publishedAt: Date.now() - 432000000,
        imageUrl: null,
      },

      // Silly stories
      {
        title: "Man Accidentally Orders 1000 Rubber Ducks, Starts Charity Drive",
        summary: "A typo in an online order led to an unexpected delivery and a creative solution that's making kids smile.",
        url: "https://www.reddit.com/r/funny/",
        category: "silly" as const,
        source: "Reddit",
        publishedAt: Date.now() - 86400000,
        imageUrl: null,
      },
      {
        title: "Cat Reviews Local Restaurants, Becomes Food Critic Sensation",
        summary: "Princess Mittens' detailed reviews of restaurant patios have earned her 50k followers and free treats.",
        url: "https://www.theonion.com/",
        category: "silly" as const,
        source: "The Onion",
        publishedAt: Date.now() - 172800000,
        imageUrl: null,
      },
      {
        title: "Town's Speed Limit Signs Replaced with Motivational Quotes",
        summary: "Instead of '25 MPH,' drivers now see 'Believe in Yourself' and 'You're Doing Great' on residential streets.",
        url: "https://www.boredpanda.com/funny/",
        category: "silly" as const,
        source: "Bored Panda",
        publishedAt: Date.now() - 259200000,
        imageUrl: null,
      },
      {
        title: "Local Man's Attempt to High-Five Everyone Goes Surprisingly Well",
        summary: "Dave's mission to high-five 100 strangers in one day resulted in 3 new friendships and a marriage proposal.",
        url: "https://www.buzzfeed.com/funny",
        category: "silly" as const,
        source: "BuzzFeed",
        publishedAt: Date.now() - 345600000,
        imageUrl: null,
      },
      {
        title: "Grocery Store Aisle Becomes Impromptu Dance Floor During Power Outage",
        summary: "When the lights went out, shoppers turned on their phone flashlights and started a conga line in aisle 7.",
        url: "https://www.mcsweeneys.net/",
        category: "silly" as const,
        source: "McSweeney's",
        publishedAt: Date.now() - 432000000,
        imageUrl: null,
      },
    ];

    // Check if stories already exist
    const existingStories = await ctx.db.query("stories").collect();
    if (existingStories.length > 0) {
      return "Stories already seeded";
    }

    // Insert all mock stories
    for (const story of mockStories) {
      await ctx.db.insert("stories", story);
    }

    return `Seeded ${mockStories.length} stories`;
  },
});
