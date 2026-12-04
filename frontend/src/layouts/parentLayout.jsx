import { Outlet } from "react-router-dom";
import ParentSidebar from "../components/ParentSidebar";
import Navbar from "../components/Navbar"; 

function ParentLayout(){
    return(
        <div className="app-layout">
            <ParentSidebar/>
            <div className="main-layout">
                <Navbar/>
                <main className="page-content">
                    <Outlet/>
                </main>
            </div>
        </div>
    )
}
export default ParentLayout