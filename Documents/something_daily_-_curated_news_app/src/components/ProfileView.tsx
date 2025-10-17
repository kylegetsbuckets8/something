import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { NewsCard } from "./NewsCard";

interface ProfileViewProps {
  onBackToHome: () => void;
}

export function ProfileView({ onBackToHome }: ProfileViewProps) {
  const user = useQuery(api.auth.loggedInUser);
  const savedStories = useQuery(api.functions.getSavedStories);
  const userStats = useQuery(api.functions.getUserStats);

  if (savedStories === undefined || userStats === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const getTotalViews = () => {
    return userStats.reduce((total, stat) => total + stat.viewCount, 0);
  };

  const getFavoriteCategory = () => {
    if (userStats.length === 0) return null;
    return userStats.reduce((prev, current) => 
      prev.viewCount > current.viewCount ? prev : current
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "sweet":
        return (
          <svg className="w-8 h-8 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        );
      case "serious":
        return (
          <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
        );
      case "silly":
        return (
          <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        );
    }
  };

  const favoriteCategory = getFavoriteCategory();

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
          Back to home
        </button>
        
        <h1 className="text-3xl font-bold text-gray-800">Your Profile</h1>
        <p className="text-gray-600">
          Welcome, {user?.email?.split('@')[0] || "friend"}!
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="bg-white rounded-xl p-6 shadow-md text-center">
          <div className="text-3xl font-bold text-indigo-600 mb-2">
            {getTotalViews()}
          </div>
          <div className="text-gray-600">Stories Viewed</div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-md text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            {savedStories.length}
          </div>
          <div className="text-gray-600">Stories Saved</div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-md text-center">
          <div className="mb-2 flex justify-center">
            {favoriteCategory ? getCategoryIcon(favoriteCategory.category) : getCategoryIcon("default")}
          </div>
          <div className="text-gray-600">
            {favoriteCategory ? `Favorite: ${favoriteCategory.category}` : "No favorite yet"}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {userStats.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Reading Habits</h2>
          <div className="space-y-3">
            {userStats.map((stat) => (
              <div key={stat.category} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span>{getCategoryIcon(stat.category)}</span>
                  <span className="font-medium capitalize">{stat.category}</span>
                </div>
                <div className="text-gray-600">
                  {stat.viewCount} view{stat.viewCount !== 1 ? 's' : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved Stories */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Saved Stories</h2>
        {savedStories.length === 0 ? (
          <div className="bg-white rounded-xl p-8 shadow-md text-center">
            <div className="text-gray-400 mb-4 flex justify-center">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg">No saved stories yet</p>
            <p className="text-gray-400 mt-2">Start exploring and save stories you love!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {savedStories.map((story) => (
              <NewsCard key={story._id} story={story} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
