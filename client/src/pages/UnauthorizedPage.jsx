import { ShieldOff } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/form/Button";

const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 p-8">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-danger-light flex items-center justify-center">
          <ShieldOff className="w-10 h-10 text-danger" />
        </div>
        <h1 className="text-3xl font-bold text-secondary-900 mb-4">
          Access Denied
        </h1>
        <p className="text-secondary-600 mb-8">
          You do not have permission to access this page. Please contact your
          administrator if you believe this is an error.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/dashboard">
            <Button variant="primary">Go to Dashboard</Button>
          </Link>
          <Link to="/login">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
