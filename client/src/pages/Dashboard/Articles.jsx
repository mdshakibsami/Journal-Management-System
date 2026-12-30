import React, { useState } from "react";
import { FaPlus } from "react-icons/fa";
import AddArticle from "../../components/Dashboard/MyArticles/AddArticle";
import MyArticlesList from "../../components/Dashboard/MyArticles/MyArticlesList";

export default function Articles() {
  const [isAddArticleOpen, setIsAddArticleOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="p-5 sm:p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">My Articles</h1>
          <p className="text-muted mt-2">
            Manage your articles and publications here
          </p>
        </div>
        <button
          onClick={() => setIsAddArticleOpen(true)}
          className="flex items-center space-x-2 px-5 py-2.5 bg-navy text-white rounded-md hover:bg-navy-hover transition font-medium shadow-none"
        >
          <FaPlus className="w-4 h-4" />
          <span>Add Article</span>
        </button>
      </div>

      <MyArticlesList refresh={refreshKey} />

      <AddArticle
        isOpen={isAddArticleOpen}
        onClose={() => {
          setIsAddArticleOpen(false);
          setRefreshKey((prev) => prev + 1);
        }}
      />
    </div>
  );
}
