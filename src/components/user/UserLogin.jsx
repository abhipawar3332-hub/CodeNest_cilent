import CredentialsLoginForm from "../../shared/CredentialsLoginForm";
import { userExists } from "../../redux/reducers/auth";

function UserLogin() {
  return (
    <CredentialsLoginForm
      title="User Login"
      endpoint="/user/login"
      entityKey="user"
      onSuccess={userExists}
      redirectTo="/"
    />
  );
}

export default UserLogin;
