/* eslint-disable react/prop-types */
import { Outlet } from "react-router-dom";

// Route layout with a fixed navbar above the routed content.
function FixedNavbarLayout({ navbar }) {
  return (
    <div>
      <div className="fixed top-0 left-0 w-full z-50">{navbar}</div>
      <div className="pt-[4rem]">
        <Outlet />
      </div>
    </div>
  );
}

export default FixedNavbarLayout;
