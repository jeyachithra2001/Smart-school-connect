import { Outlet } from "react-router-dom";
import StudentSidebar from "../components/StudentSidebar";
import Navbar from "../components/Navbar";

function StudentLayout(){
    return( 
        <div className="app-layout">
            <StudentSidebar/>
            <div className="main-layout">
                <Navbar/>
                <main className="page-content">
                    <Outlet/>
                </main>
            </div>
        </div>
    )
}
export default StudentLayout