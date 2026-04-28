import React, { useEffect, useState } from "react";
import html2canvas from "html2canvas";
import "./RetrieveThoughts.css";

const RetrieveThoughts = () => {
  const [thoughts, setThoughts] = useState([]);
  const [filteredCategory, setFilteredCategory] = useState("all");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    fetch("/api/retrieveThoughts")
      .then((response) => response.json())
      .then((data) => setThoughts(data))
      .catch((err) => console.error("Error fetching thoughts:", err));
  }, []);

  const categoryColors = {
    rants: "#e44002",
    thoughts: "#f9b234",
    ideas: "#3ecd5e",
    plans: "#952aff",
    feelings: "#cd3e94",
    reflections: "#4c49ea",
    dreams: "#f9b234",
    goals: "#3ecd5e",
    confession: "#e44002",
    promises: "#952aff",
    startup_ideas: "#cd3e94",
    quotes: "#4c49ea",
  };

  const filterThoughts = (category) => {
    setFilteredCategory(category);
    setIsDropdownOpen(false);
  };

const handleCardClick = async (id) => {
  const cardElement = document.getElementById(`thought-card-${id}`);
  const canvas = await html2canvas(cardElement, {
    scale: 3, // Increase the scale for higher resolution
    useCORS: true, // Ensure cross-origin images are captured
    logging: false,
  });
  const imageURL = canvas.toDataURL("image/png");

  // Detect platform and take appropriate action
  if (navigator.share) {
    // For Android (share using navigator.share)
    try {
      const blob = await (await fetch(imageURL)).blob();
      const file = new File([blob], `thought-${id}.png`, { type: "image/png" });
      await navigator.share({
        title: "Share Thought",
        files: [file],
      });
    } catch (error) {
      console.error("Sharing failed:", error);
    }
  } else {
    // For Windows/Desktop (open in new tab)
    const newTab = window.open();
    newTab.document.write(`<img src="${imageURL}" alt="Thought Image"/>`);
    newTab.document.close();
  }
};


  const filteredThoughts =
    filteredCategory === "all"
      ? thoughts
      : thoughts.filter((thought) => thought.category === filteredCategory);

  return (
    <div className="all_in_one_container">
      {/* Filter Dropdown Section */}
      <div className="filter_dropdown_container">
        <button
          className="filter_dropdown_button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <img src="/assets/images/filter.svg" alt="Filter" className="filter_icon" />
        </button>
        {isDropdownOpen && (
          <div className="filter_dropdown_menu">
            <div
              className={`filter_option ${
                filteredCategory === "all" ? "active" : ""
              }`}
              onClick={() => filterThoughts("all")}
            >
              None
            </div>
            {Object.keys(categoryColors).map((category) => (
              <div
                key={category}
                className={`filter_option ${
                  filteredCategory === category ? "active" : ""
                }`}
                onClick={() => filterThoughts(category)}
              >
                {category}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Thoughts Section */}
      <div className="the_box">
        {filteredThoughts.map((thought, index) => (
          <div
            key={index}
            id={`thought-card-${index}`}
            className="per_confession_item"
            style={{
              backgroundColor: categoryColors[thought.category] || "#121212",
            }}
            onClick={() => handleCardClick(index)} // Trigger on card click
          >
            <a href="#" className="confession_share_a">
              <div className="confession_acual_text">{thought.content}</div>
              <div className="category_label">
                Category: {thought.category}
              </div>
              <div className="confessed_date_box">
                <span className="confessed_date_time">
                  {new Date(thought.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="confession_card_bg"></div>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RetrieveThoughts;
