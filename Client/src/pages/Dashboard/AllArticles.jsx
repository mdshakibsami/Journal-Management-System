import AllArticlesList from "../../components/Dashboard/AllArticles/AllArticlesList";

export default function AllArticles() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold ibm-plex-sans text-gray-900">All Articles</h1>
        <p className="text-gray-600 mt-1">
          Manage and review all submitted articles
        </p>
      </div>

      <AllArticlesList />
    </div>
  );
}
