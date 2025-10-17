"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

const NEWS_API_KEY = process.env.NEWS_API_KEY;
const NEWS_API_BASE_URL = "https://newsapi.org/v2";

// Helper function to filter sweet stories
function isSweetStory(title: string, description: string): boolean {
  const combined = (title + " " + description).toLowerCase();
  const negativeKeywords = ["death", "died", "killed", "murder", "war", "violence", "crime", "accident", "disaster", "tragedy", "funeral", "protest", "lawsuit", "scandal", "corruption", "arrest", "charged", "guilty", "prison", "jail", "shooting", "attack", "bomb", "terror", "crash", "fire", "flood", "earthquake"];
  return !negativeKeywords.some(keyword => combined.includes(keyword));
}

interface NewsApiArticle {
  title: string;
  description: string;
  url: string;
  source: {
    name: string;
  };
  publishedAt: string;
  urlToImage?: string;
}

interface NewsApiResponse {
  articles: NewsApiArticle[];
  status: string;
  totalResults: number;
}

export const fetchStoriesByCategory = action({
  args: { 
    category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")),
    count: v.optional(v.number())
  },
  handler: async (ctx, args): Promise<any[]> => {
    if (!NEWS_API_KEY) {
      // Fallback to existing seeded stories if no API key
      return await ctx.runQuery(internal.functions.getSeededStoriesByCategory, { 
        category: args.category 
      });
    }

    const count = args.count || 20;
    let query = "";
    let sources = "";

    // Map categories to search queries and sources
    switch (args.category) {
      case "sweet":
        // Focus on slice-of-life, heartwarming stories without politics or death
        query = "(community garden OR local hero OR teacher OR student OR pet OR animal rescue OR small business OR neighborhood OR friendship OR family OR celebration OR achievement OR art OR music OR food OR cooking OR volunteer OR charity OR kindness OR helping OR graduation OR wedding OR birthday OR festival OR library OR school OR children OR elderly OR reunion OR surprise OR gift OR donation OR recovery OR healing OR adoption OR mentorship OR creativity OR innovation OR local news OR human interest) -death -died -killed -murder -war -politics -election -government -crime -accident -disaster -tragedy -funeral -violence -protest -lawsuit -scandal -corruption";
        sources = "bbc-news,npr,cbs-news,abc-news";
        break;
      case "serious":
        query = "(politics OR economy OR climate OR healthcare OR international OR government OR policy OR finance OR business OR technology OR science OR research OR education OR law OR regulation OR trade OR market OR inflation OR unemployment OR election OR congress OR senate OR president OR supreme court OR federal OR state OR global OR world OR nation OR country OR diplomatic OR military OR security OR energy OR environment OR infrastructure OR budget OR tax OR immigration OR medicare OR social security)";
        sources = "reuters,associated-press,bbc-news,cnn,the-wall-street-journal,financial-times";
        break;
      case "silly":
        query = "(funny OR weird OR unusual OR bizarre OR entertainment OR viral OR meme OR quirky OR celebrity OR pop culture OR internet OR social media OR trending OR hilarious OR amusing OR comedy OR parody OR satire OR prank OR fail OR blooper OR cute animals OR pets doing funny things OR unusual events OR strange news OR lighthearted OR whimsical OR absurd OR ridiculous OR entertaining OR humorous)";
        sources = "buzzfeed,entertainment-weekly,people,us-weekly";
        break;
    }

    try {
      const url = new URL(`${NEWS_API_BASE_URL}/everything`);
      url.searchParams.set("q", query);
      url.searchParams.set("language", "en");
      url.searchParams.set("sortBy", "publishedAt");
      url.searchParams.set("pageSize", count.toString());
      url.searchParams.set("from", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

      const response = await fetch(url.toString(), {
        headers: {
          "X-API-Key": NEWS_API_KEY,
        },
      });

      if (!response.ok) {
        throw new Error(`NewsAPI error: ${response.status}`);
      }

      const data: NewsApiResponse = await response.json();
      
      // Transform and filter articles
      const stories = data.articles
        .filter(article => 
          article.title && 
          article.description && 
          article.url &&
          !article.title.includes("[Removed]") &&
          !article.description.includes("[Removed]")
        )
        .filter(article => {
          // Additional filtering for sweet category
          if (args.category === "sweet") {
            return isSweetStory(article.title, article.description);
          }
          return true;
        })
        .map(article => ({
          title: article.title,
          summary: article.description,
          url: article.url,
          category: args.category,
          source: article.source.name,
          publishedAt: new Date(article.publishedAt).getTime(),
          imageUrl: article.urlToImage || null,
        }));

      // Store stories in database for caching
      for (const story of stories.slice(0, 10)) {
        await ctx.runMutation(internal.functions.upsertStory, story);
      }

      // Shuffle and return limited number
      const shuffled = stories.sort(() => Math.random() - 0.5);
      return shuffled.slice(0, 4);

    } catch (error) {
      console.error("Error fetching from NewsAPI:", error);
      // Fallback to seeded stories
      return await ctx.runQuery(internal.functions.getSeededStoriesByCategory, { 
        category: args.category 
      });
    }
  },
});

export const searchStories = action({
  args: { 
    query: v.string(),
    category: v.optional(v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")))
  },
  handler: async (ctx, args): Promise<any[]> => {
    if (!NEWS_API_KEY) {
      return [];
    }

    try {
      const url = new URL(`${NEWS_API_BASE_URL}/everything`);
      url.searchParams.set("q", args.query);
      url.searchParams.set("language", "en");
      url.searchParams.set("sortBy", "relevancy");
      url.searchParams.set("pageSize", "10");

      const response = await fetch(url.toString(), {
        headers: {
          "X-API-Key": NEWS_API_KEY,
        },
      });

      if (!response.ok) {
        throw new Error(`NewsAPI error: ${response.status}`);
      }

      const data: NewsApiResponse = await response.json();
      
      return data.articles
        .filter(article => 
          article.title && 
          article.description && 
          article.url &&
          !article.title.includes("[Removed]")
        )
        .map(article => ({
          title: article.title,
          summary: article.description,
          url: article.url,
          category: args.category || "serious" as const,
          source: article.source.name,
          publishedAt: new Date(article.publishedAt).getTime(),
          imageUrl: article.urlToImage || null,
        }));

    } catch (error) {
      console.error("Error searching NewsAPI:", error);
      return [];
    }
  },
});
