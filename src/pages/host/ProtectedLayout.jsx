import FixedNavbarLayout from "../../shared/FixedNavbarLayout";
import HostNavbar from "./HostNavbar";

function ProtectedLayout() {
  return <FixedNavbarLayout navbar={<HostNavbar />} />;
}

export default ProtectedLayout;
