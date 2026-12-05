import "./sidebar.css"
import { NavLink } from "react-router-dom" 

function ParentSidebar () {
    return(
        <div className="sidebar">
            <div className="sidebar__top">
                <p><i className="fa-solid fa-graduation-cap"></i></p>
                <p>Smart School Connect</p>
            </div>
            <div className="sidebar__menus">
                <NavLink to="/parent" end className="menu__item"><span><i className="fa-brands fa-dashcube"></i></span> Dashboard</NavLink>
                <NavLink to="/parent/mychild" className="menu__item"><span><i className="fa-solid fa-child"></i></span> My Child </NavLink>
                <NavLink to="/parent/homework" className="menu__item"><span><i className="fa-solid fa-note-sticky"></i></span> Child Homework</NavLink>
                <NavLink to="/parent/message" className="menu__item"><span><i className="fa-solid fa-message"></i></span>Messages</NavLink>
                <NavLink to="/parent/aiassistant" className="menu__item"><span><i className="fa-solid fa-robot"></i></span> AI Assistant</NavLink>
                <NavLink to="/" className="menu__item"><span><i className="fa-solid fa-right-from-bracket"></i></span> Logout</NavLink>
            </div>
        </div>
    )
}

export default ParentSidebar