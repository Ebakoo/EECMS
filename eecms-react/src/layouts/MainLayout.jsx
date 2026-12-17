
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";

function MainLayout() {
    return (
        <div className="min-h-screen bg-slate-100">

            {/* Fixed Sidebar */}
            <Sidebar />

            {/* Main Application Area */}
            <div className="ml-64 min-h-screen flex flex-col">

                {/* Topbar */}
                <Topbar />

                {/* Page Content */}
                <main className="flex-1 p-5 md:p-7">
                    <Outlet />
                </main>

                {/* Footer */}
                <Footer />

            </div>
        </div>
    );
}

export default MainLayout;
