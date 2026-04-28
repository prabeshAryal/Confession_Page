import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import './PersonalThoughts.css'

const PersonalThoughtsPage = () => {
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("rants");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ipAddress, setIpAddress] = useState("");

  // Fetch IP address on component mount
  useEffect(() => {
    const fetchIpAddress = async () => {
      try {
        const response = await fetch("https://api.ipify.org?format=json");
        const data = await response.json();
        setIpAddress(data.ip);
      } catch (err) {
        console.error("Error fetching IP address:", err);
        setIpAddress("Unavailable");
      }
    };

    fetchIpAddress();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/submitThought", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          category,
          timestamp: new Date().toISOString(),
          ipAddress: ipAddress,
          userAgent: navigator.userAgent,
        }),
      });

      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Your note has been saved!",
          showConfirmButton: false,
          timer: 1500,
        });
        setContent(""); // Clear the textarea
      } else {
        const errorMessage = await response.text();
        setError(errorMessage);
        Swal.fire({
          icon: "error",
          title: "Failed to save your note. Please try again.",
        });
      }
    } catch (err) {
      console.error("Error submitting notes:", err);
      Swal.fire({
        icon: "error",
        title: "An unexpected error occurred.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTextareaResize = (event) => {
    const textarea = event.target;
    textarea.style.height = "auto";
    textarea.style.height = Math.min(textarea.scrollHeight, 400) + "px";
  };

  return (
    <div className="container">
      <header>
        <h1>Welcome to My Personal Space</h1>
        <p id="dynamic-text">
        <span id="line1">This is where I jot down my thoughts, ideas, and reflections.</span>
        <span id="line2">- My place to organize, unwind, and let it all out.</span>
      </p>
      </header>
      <main>
        <div className="confess-box">
          <form onSubmit={handleSubmit}>
            <select
              className="dropdown"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              onFocus={(e) => e.target.style.textAlign = "left"}  // Align to left when clicked
              onBlur={(e) => e.target.style.textAlign = "center"} // Revert to center when focus is lost
            >
              <option value="rants">Rant</option>
              <option value="thoughts">General Thoughts</option>
              <option value="ideas">Ideas</option>
              <option value="plans">Plans/Proposals</option>
              <option value="feelings">Feelings</option>
              <option value="reflections">Reflections</option>
              <option value="dreams">Dreams</option>
              <option value="goals">Goals</option>
              <option valu e="confession">Confession</option>
              <option value="promises">Promises</option>
              <option value="startup_ideas">Startup Ideas</option>
              <option value="quotes">Quotes</option>
            </select>
            <textarea
              name="content"
              id="content"
              placeholder="Write your thoughts here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onInput={handleTextareaResize}
              required
            ></textarea>
            <button type="submit" id="submitButton" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </button>
            {loading && <div id="loader" className="loader"></div>}
          </form>
          {error && <div id="errorContainer">{error}</div>}
        </div>
      </main>
    </div>
  );
};



export default PersonalThoughtsPage;
