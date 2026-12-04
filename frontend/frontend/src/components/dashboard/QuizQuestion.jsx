import React from "react";

const QuizQuestion = ({ question, options, onSelect, index, selectedOptionId }) => {
  const handleOptionClick = (option) => {
    onSelect(option.id);
  };

  return (
    <div style={{ marginBottom: "16px" }}>
      <p style={{ fontSize: "15px", marginBottom: "12px", fontWeight: 500 }}>
        <strong>Q{index + 1}: {question}</strong>
      </p>
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => handleOptionClick(option)}
          style={{
            width: "100%",
            padding: "10px 14px",
            marginBottom: "8px",
            border: "1px solid var(--border-color, #e2e8f0)",
            borderRadius: "8px",
            backgroundColor:
              option.id === selectedOptionId
                ? "var(--accent-primary)"
                : "transparent",
            color:
              option.id === selectedOptionId
                ? "white"
                : "var(--text-primary)",
            fontSize: "14px",
            cursor: "pointer",
            transition: "background-color 0.2s",
          }}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
};

export default QuizQuestion;