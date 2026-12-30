import AllArticlesList from "../../components/Dashboard/AllArticles/AllArticlesList";

export default function AllArticles() {
  return (
    <div className="p-5 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">All Articles</h1>
        <p className="text-muted mt-1">
          Manage and review all submitted articles
        </p>
      </div>

      <AllArticlesList />
    </div>
  );
}
