import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster, toast } from "sonner";
import { useState } from "react";
import { CategorySelector } from "./components/CategorySelector";
import { StoriesView } from "./components/StoriesView";
import { ProfileView } from "./components/ProfileView";

type Category = "sweet" | "serious" | "silly";
type View = "home" | "stories" | "profile";

export default function App() {
  const [currentView, setCurrentView] = useState<View>("home");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const seedStories = useMutation(api.functions.seedStories);

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setCurrentView("stories");
  };

  const handleBackToHome = () => {
    setCurrentView("home");
    setSelectedCategory(null);
  };

  const handleShowProfile = () => {
    setCurrentView("profile");
  };

  const handleSeedStories = async () => {
    try {
      const result = await seedStories({});
      toast.success(result);
    } catch (error) {
      toast.error("Failed to seed stories");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex justify-between items-center">
          <button 
            onClick={handleBackToHome}
            className="text-2xl font-bold text-gray-800 hover:text-indigo-600 transition-colors"
          >
            Something Daily
          </button>
          <div className="flex items-center gap-4">
            <Authenticated>
              <button
                onClick={handleSeedStories}
                className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
              >
                Seed Stories
              </button>
              <button
                onClick={handleShowProfile}
                className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
              >
                Profile
              </button>
            </Authenticated>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <Content 
          currentView={currentView}
          selectedCategory={selectedCategory}
          onCategorySelect={handleCategorySelect}
          onBackToHome={handleBackToHome}
        />
      </main>
      
      <Toaster />
    </div>
  );
}

function Content({ 
  currentView, 
  selectedCategory, 
  onCategorySelect, 
  onBackToHome 
}: {
  currentView: View;
  selectedCategory: Category | null;
  onCategorySelect: (category: Category) => void;
  onBackToHome: () => void;
}) {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Unauthenticated>
        <div className="text-center space-y-6">
          <div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
              Something Daily
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Your daily peek at the world in three different moods
            </p>
          </div>
          <SignInForm />
        </div>
      </Unauthenticated>

      <Authenticated>
        {currentView === "home" && (
          <div className="space-y-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
                Something Daily
              </h1>
              <p className="text-xl text-gray-600 mb-2">
                Welcome back, {loggedInUser?.email?.split('@')[0] || "friend"}!
              </p>
              <p className="text-lg text-gray-500">
                Choose your mood for today's stories
              </p>
            </div>
            <CategorySelector onCategorySelect={onCategorySelect} />
          </div>
        )}

        {currentView === "stories" && selectedCategory && (
          <StoriesView 
            category={selectedCategory} 
            onBackToHome={onBackToHome}
          />
        )}

        {currentView === "profile" && (
          <ProfileView onBackToHome={onBackToHome} />
        )}
      </Authenticated>
    </div>
  );
}
