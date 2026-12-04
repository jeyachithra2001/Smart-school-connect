import { Outlet } from "react-router-dom";
import TeacherSidebar from "../components/teacherSidebar"
import Navbar from "../components/Navbar";

function TeacherLayout(){ 
    return(
        <div className="app-layout">
            <TeacherSidebar/>
            <div className="main-layout">
                <Navbar/>
                <main className="page-content">
                    <Outlet/>
                </main>
            </div>
        </div>
    )
}

export default TeacherLayout