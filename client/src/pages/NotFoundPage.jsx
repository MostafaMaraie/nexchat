import { Link } from "react-router-dom";

const NotFoundPage = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-gray-100 gap-4">
        <h1 className="text-8xl font-bold text-blue-500">404</h1>
        <p className="text-xl text-gray-400">Page not found.</p>
        <Link to="/" className="text-blue-400 hover:underline">
            Go back home
        </Link>
    </div>
);

export default NotFoundPage;
