import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface Story {
  _id: Id<"stories">;
  title: string;
  summary: string;
  url: string;
  category: "sweet" | "serious" | "silly";
  source: string;
  publishedAt: number;
  imageUrl?: string | null;
}

interface NewsCardProps {
  story: Story;
  onStoryClick?: (storyId: Id<"stories">) => void;
}

export function NewsCard({ story, onStoryClick }: NewsCardProps) {
  const saveStory = useMutation(api.functions.saveStory);

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await saveStory({ storyId: story._id });
      toast.success("Story saved!");
    } catch (error) {
      toast.error("Failed to save story");
    }
  };

  const handleCardClick = () => {
    if (onStoryClick) {
      onStoryClick(story._id);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "sweet":
        return "bg-rose-100 text-rose-800";
      case "serious":
        return "bg-indigo-100 text-indigo-800";
      case "silly":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <article 
      className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden ${
        onStoryClick ? 'cursor-pointer hover:scale-[1.02]' : ''
      }`}
      onClick={handleCardClick}
    >
      {/* Image if available */}
      {story.imageUrl && (
        <div className="aspect-video w-full overflow-hidden">
          <img 
            src={story.imageUrl} 
            alt={story.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(story.category)}`}>
              {story.category}
            </span>
            <span className="text-sm text-gray-500">{story.source}</span>
          </div>
          <button
            onClick={handleSave}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            title="Save story"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900 leading-tight hover:text-indigo-600 transition-colors">
            {story.title}
          </h2>
          <p className="text-gray-600 leading-relaxed line-clamp-3">
            {story.summary}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-500">
            {formatDate(story.publishedAt)}
          </span>
          <div className="flex items-center gap-3">
            {onStoryClick && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStoryClick(story._id);
                }}
                className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Read more
                <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
            <a
              href={story.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              Original
              <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
