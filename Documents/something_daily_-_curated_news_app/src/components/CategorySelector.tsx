type Category = "sweet" | "serious" | "silly";

interface CategorySelectorProps {
  onCategorySelect: (category: Category) => void;
}

export function CategorySelector({ onCategorySelect }: CategorySelectorProps) {
  const categories = [
    {
      id: "sweet" as const,
      title: "Something Sweet",
      description: "Uplifting stories, small wins, human kindness",
      icon: (
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      bgColor: "bg-gradient-to-br from-pink-100 to-rose-200",
      hoverColor: "hover:from-pink-200 hover:to-rose-300",
      textColor: "text-rose-800",
    },
    {
      id: "serious" as const,
      title: "Something Serious",
      description: "Global news, politics, economy, important updates",
      icon: (
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      bgColor: "bg-gradient-to-br from-blue-100 to-indigo-200",
      hoverColor: "hover:from-blue-200 hover:to-indigo-300",
      textColor: "text-indigo-800",
    },
    {
      id: "silly" as const,
      title: "Something Silly",
      description: "Weird internet finds, funny stories, lighthearted fun",
      icon: (
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      bgColor: "bg-gradient-to-br from-yellow-100 to-orange-200",
      hoverColor: "hover:from-yellow-200 hover:to-orange-300",
      textColor: "text-orange-800",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onCategorySelect(category.id)}
          className={`
            ${category.bgColor} ${category.hoverColor}
            p-8 rounded-2xl shadow-lg transition-all duration-300
            hover:shadow-xl hover:scale-105 active:scale-95
            text-left group
          `}
        >
          <div className="space-y-4">
            <div className={`${category.textColor} mb-2`}>{category.icon}</div>
            <h3 className={`text-2xl font-bold ${category.textColor}`}>
              {category.title}
            </h3>
            <p className={`${category.textColor} opacity-80 leading-relaxed`}>
              {category.description}
            </p>
            <div className={`
              inline-flex items-center text-sm font-medium ${category.textColor}
              group-hover:translate-x-1 transition-transform
            `}>
              Explore stories
              <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
