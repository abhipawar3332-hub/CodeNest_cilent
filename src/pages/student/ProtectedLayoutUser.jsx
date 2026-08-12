import FixedNavbarLayout from "../../shared/FixedNavbarLayout";
import UserNavbar from "./UserNavbar";

function ProtectedLayoutUser() {
  return <FixedNavbarLayout navbar={<UserNavbar />} />;
}

export default ProtectedLayoutUser;
