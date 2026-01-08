/**
 * Not Found Page (404)
 * Displayed when a route doesn't exist
 */

import { Link } from "react-router-dom";
import { HiExclamation } from "react-icons/hi";
import { Button } from "../../components/common";
import { ROUTES } from "../../utils/constants";

/**
 * NotFoundPage Component
 */
const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-red-100 rounded-full">
            <HiExclamation className="h-12 w-12 text-red-600" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
        <h2 className="text-xl font-medium text-gray-700 mb-4">
          Page Not Found
        </h2>
        <p className="text-gray-500 max-w-md mx-auto mb-8">
          Sorry, the page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to={ROUTES.HOME}>
            <Button variant="primary">Go to Home</Button>
          </Link>
          <Link to={ROUTES.ARTICLES}>
            <Button variant="outline">Browse Articles</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
