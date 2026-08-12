import FixedNavbarLayout from "../../shared/FixedNavbarLayout";
import HomeNavbar from "../homepage/HomeNavbar";

function UserProtectedLayout() {
  return <FixedNavbarLayout navbar={<HomeNavbar />} />;
}

export default UserProtectedLayout;
