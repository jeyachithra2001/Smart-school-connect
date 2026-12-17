import "./StudentHomework.css"
import { getAllHomework, completeHomework } from "../../services/homeworkServices"
import { useState, useEffect } from "react"

function StudentHomework() {

    const [homework, setHomework] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [selectedFilter, setSelectedFilter] = useState("all")
    const [updatingId, setUpdatingId] = useState(null)

    const fetchHomework = async () => {
        try {
            setLoading(true)
            setError("")

            const response = await getAllHomework()

            const tasks = response.homework || response.homeworks || []

            setHomework(tasks)
        } catch (error) {
            setError(error.response?.data?.message || "Failed to load homework")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchHomework()
    }, [])

    const filteredHomework = homework.filter((task) => {
        if (selectedFilter === "all") {
            return true
        }
        return task.status === selectedFilter
    })

    const handleComplete = async (id) => {
        try {
            setUpdatingId(id)
            setError("")
            await completeHomework(id)
            setHomework((previousHomework) =>
                previousHomework.map((task) => task._id === id ?
                    { ...task, status: "completed" } : task
                ))
        } catch (error) {
            setError(error.response?.data?.message || "Unable to complete Homework")
        } finally {
            setUpdatingId(null)
        }
    }

    return (
        <div className="container">
            <h2 className="page-title">My Homework</h2>
            <div className="homework-filter">
                <button onClick={() => setSelectedFilter("all")} className="filter__btn">All</button>
                <button onClick={() => setSelectedFilter("pending")} className="filter__btn">Pending</button>
                <button onClick={() => setSelectedFilter("completed")} className="filter__btn">Completed</button>
            </div>

            {loading ? (
                <p>Loading Homework...</p>
            ) : error ? (
                <p>{error}</p>
            ) : filteredHomework.length > 0 ? (
                filteredHomework.map((task) => (
                    <div key={task._id} className="homework__sec__content">
                        <div className="homework">
                            <span><i className="fa-solid fa-book-open-reader"></i></span>
                            <p>{task.title}</p>
                        </div>
                        
                        <div className="homework__status__duedate">
                            <p className={task.status === "completed" ? "homework__status__pos" : "homework__status__neg"}>{task.status}</p>

                            {task.dueDate && (
                                <p>Due {new Date(task.dueDate).toLocaleDateString()}</p>
                            )}

                            {task.status === "pending" && (
                                <button disabled={updatingId === task._id} onClick={() => handleComplete(task._id)}>{updatingId === task._id ? "Updating..." : "complete"}</button>
                            )}
                        </div>
                    </div>
                ))
            ) : (
                <p className="no-homework">No Homework Found</p>
            )}
        </div>
    )
}
export default StudentHomework