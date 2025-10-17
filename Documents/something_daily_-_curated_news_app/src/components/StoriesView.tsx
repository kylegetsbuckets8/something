import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { NewsCard } from "./NewsCard";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";
import { StoryDetailView } from "./StoryDetailView";

type Category = "sweet" | "serious" | "silly";

interface StoriesViewProps {
  category: Category;
  onBackToHome: () => void;
}

export function StoriesView({ category, onBackToHome }: StoriesViewProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedStoryId, setSelectedStoryId] = useState<Id<"stories"> | null>(null);
  
  const stories = useQuery(api.functions.getStoriesByCategory, { category });
  const trackView = useMutation(api.functions.trackCategoryView);
  const seedStories = useMutation(api.functions.seedStories);

  useEffect(() => {
    trackView({ category });
  }, [category, trackView]);

  const handleSeedStories = async () => {
    try {
      const result = await seedStories({});
      toast.success(result);
      setRefreshKey(prev => prev + 1);
    } catch (error) {
      toast.error("Failed to seed stories");
    }
  };

  const handleStoryClick = (storyId: Id<"stories">) => {
    setSelectedStoryId(storyId);
  };

  const handleBackToStories = () => {
    setSelectedStoryId(null);
  };

  const getCategoryInfo = (cat: Category) => {
    switch (cat) {
      case "sweet":
        return {
          title: "Something Sweet",
          icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          ),
          color: "text-rose-600",
          bgColor: "bg-rose-50",
        };
      case "serious":
        return {
          title: "Something Serious",
          icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
          ),
          color: "text-indigo-600",
          bgColor: "bg-indigo-50",
        };
      case "silly":
        return {
          title: "Something Silly",
          icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
          color: "text-orange-600",
          bgColor: "bg-orange-50",
        };
    }
  };

  const categoryInfo = getCategoryInfo(category);

  if (selectedStoryId) {
    return (
      <StoryDetailView 
        storyId={selectedStoryId} 
        onBackToStories={handleBackToStories}
      />
    );
  }

  if (stories === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <button
          onClick={onBackToHome}
          className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors mb-4"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to categories
        </button>
        
        <div className={`inline-block px-6 py-3 rounded-full ${categoryInfo.bgColor}`}>
          <h1 className={`text-3xl font-bold ${categoryInfo.color} flex items-center gap-3`}>
            <span className={categoryInfo.color}>{categoryInfo.icon}</span>
            {categoryInfo.title}
          </h1>
        </div>
      </div>

      {/* Stories */}
      {stories.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4 flex justify-center">
            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <p className="text-gray-500 text-lg mb-4">No stories available in this category yet.</p>
          <button
            onClick={handleSeedStories}
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-colors shadow-sm hover:shadow-md"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Load Sample Stories
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {stories.map((story) => (
            <NewsCard 
              key={`${story._id}-${refreshKey}`} 
              story={story} 
              onStoryClick={handleStoryClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}
