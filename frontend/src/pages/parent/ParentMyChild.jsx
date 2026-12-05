import { useEffect, useState } from "react";
import { linkChild, getMyChildren } from "../../services/parentServices";
import "./ParentMyChild.css";

function ParentMyChild() {

    const [studentCode, setStudentCode] = useState("");
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(false);
    const [linking, setLinking] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // GET LINKED CHILDREN
    const fetchChildren = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getMyChildren();

            if (response.success) {
                setChildren(response.children || []);
            }

        } catch (err) {
            console.error("Fetch Children Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to fetch children"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChildren();
    }, []);

    // LINK CHILD
    const handleLinkChild = async (e) => {
        e.preventDefault();

        if (!studentCode.trim()) {
            setError("Please enter Student Linking Code");
            setMessage("");
            return;
        }

        try {
            setLinking(true);
            setError("");
            setMessage("");

            const response = await linkChild(studentCode.trim());

            if (response.success) {
                setMessage(response.message);
                setStudentCode("");

                await fetchChildren();
            }

        } catch (err) {
            console.error("Link Child Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to link child"
            );
        } finally {
            setLinking(false);
        }
    };

    return (
        <div className="parent-child-page">

            <div className="parent-child-header">
                <h2>My Child</h2>
                <p>Connect your child's account and monitor their progress.</p>
            </div>

            {/* LINK CHILD SECTION */}
            <div className="link-child-card">

                <div className="link-child-title">
                    <div className="child-icon">
                        <i className="fa-solid fa-user-plus"></i>
                    </div>

                    <div>
                        <h3>Link Your Child</h3>
                        <p>Enter the Student Linking Code to connect your child.</p>
                    </div>
                </div>

                <form onSubmit={handleLinkChild}>

                    <label>Student Linking Code</label>

                    <div className="link-child-input">
                        <input
                            type="text"
                            placeholder="Example: SSC-A7B82C9D"
                            value={studentCode}
                            onChange={(e) => setStudentCode(e.target.value)}
                        />

                        <button type="submit" disabled={linking}>
                            {linking ? "Linking..." : "Link Child"}
                        </button>
                    </div>

                    {message && (
                        <p className="child-success">{message}</p>
                    )}

                    {error && (
                        <p className="child-error">{error}</p>
                    )}

                </form>
            </div>

            {/* LINKED CHILDREN */}
            <div className="linked-children-section">

                <div className="linked-children-heading">
                    <h3>Linked Children</h3>
                    <span>{children.length} Child(ren)</span>
                </div>

                {loading ? (
                    <p className="child-loading">Loading children...</p>
                ) : children.length === 0 ? (

                    <div className="no-children">
                        <i className="fa-solid fa-children"></i>
                        <h3>No Children Linked Yet</h3>
                        <p>Enter your child's Student Linking Code above to connect.</p>
                    </div>

                ) : (

                    <div className="children-grid">

                        {children.map((child) => (
                            <div className="child-card" key={child._id}>

                                <div className="child-card-icon">
                                    <i className="fa-solid fa-user-graduate"></i>
                                </div>

                                <div className="child-details">
                                    <h3>{child.name}</h3>

                                    <p>
                                        <i className="fa-solid fa-envelope"></i>
                                        {child.email}
                                    </p>

                                    <p>
                                        <i className="fa-solid fa-book"></i>
                                        Grade: {child.grade || "Not assigned"}
                                    </p>

                                    <p>
                                        <i className="fa-solid fa-users"></i>
                                        Section: {child.section || "Not assigned"}
                                    </p>
                                </div>

                                <span className="child-linked-status">
                                    <i className="fa-solid fa-circle-check"></i>
                                    Linked
                                </span>

                            </div>
                        ))}

                    </div>
                )}

            </div>

        </div>
    );
}

export default ParentMyChild;