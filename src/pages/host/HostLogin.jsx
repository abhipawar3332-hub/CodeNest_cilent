import CredentialsLoginForm from "../../shared/CredentialsLoginForm";
import { hostExists } from "../../redux/reducers/auth";

function HostLogin() {
  return (
    <CredentialsLoginForm
      title="Admin Login"
      endpoint="/admin/login"
      entityKey="host"
      onSuccess={hostExists}
      redirectTo="/host-dashboard"
    />
  );
}

export default HostLogin;
