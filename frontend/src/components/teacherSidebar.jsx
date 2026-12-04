import "./sidebar.css"
import { NavLink } from "react-router-dom"

function StudentSidebar(){ 
    return(
        <div className="sidebar">
            <div className="sidebar__top">
                <p><i className="fa-solid fa-graduation-cap"></i></p>
                <p>Smart School Connect</p>
            </div>
            <div className="sidebar__menus">
                <NavLink to="/teacher" end className="menu__item"><span><i className="fa-brands fa-dashcube"></i></span> Dashboard</NavLink>
                <NavLink to="/teacher/classes" end className="menu__item"><span><i className="fa-solid fa-school"></i></span> My Classes</NavLink>
                <NavLink to="/teacher/homework" className="menu__item"><span><i className="fa-solid fa-note-sticky"></i></span> Manage Homework</NavLink>
                <NavLink to="/teacher/message" className="menu__item"><span><i className="fa-solid fa-message"></i></span>Send Messages</NavLink>
                <NavLink to="/teacher/aiassistant" className="menu__item"><span><i className="fa-solid fa-robot"></i></span> AI Assistant</NavLink>
                <NavLink to="/" className="menu__item"><span><i className="fa-solid fa-right-from-bracket"></i></span> Logout</NavLink>
            </div>
        </div>
    )
}
export default StudentSidebar