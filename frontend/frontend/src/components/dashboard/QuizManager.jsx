import React, { useState, useEffect } from "react";
import QuizQuestion from "./QuizQuestion";
import { DBS_QUESTIONS } from "../../utils/dbsQuestions";

const NUM_QUESTIONS = 10;

const getRandomQuestions = (questions) => {
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, NUM_QUESTIONS);
};

const QuizManager = () => {
  const [questions, setQuestions] = useState([]);
  const [state, setState] = useState({
    answers: new Map(),
    completed: false,
    score: 0,
  });
  const [showResults, setShowResults] = useState(false);
  const [quizPhase, setQuizPhase] = useState("start"); // 'start', 'in-progress', 'results'

  // Select random questions when quiz phase changes to 'start'
  useEffect(() => {
    if (quizPhase === "start") {
      const randomQuestions = getRandomQuestions(DBS_QUESTIONS);
      setQuestions(randomQuestions);
      setState({
        answers: new Map(),
        completed: false,
        score: 0,
      });
      setQuizPhase("in-progress");
    }
  }, [quizPhase]);

  const handleAnswerSelect = (questionId, optionId) => {
    setState((prev) => {
      const newAnswers = new prev.answers;
      newAnswers.set(questionId, optionId);

      const question = DBS_QUESTIONS.find((q) => q.id === questionId);
      const scoreChange = question ? question.options.find((o) => o.id === optionId)?.score || 0 : 0;

      let newScore = prev.score + scoreChange;

      // Cap score between 0 and 100
      if (newScore > 100) newScore = 100;
      if (newScore < 0) newScore = 0;

      return {
        answers: newAnswers,
        score: newScore,
      };
    });
  };

  const calculateFinalScore = () => {
    let totalScore = 0;
    state.answers.forEach((optionId, questionId) => {
      const question = DBS_QUESTIONS.find((q) => q.id === questionId);
      if (question) {
        const selectedOption = question.options.find((o) => o.id === optionId);
        if (selectedOption) {
          totalScore += selectedOption.score;
        }
      }
    });
    // Normalize to 0-100 scale (each question scores 5/-5, 10 questions = -50 to +50, scale to 0-100)
    const normalizedScore = Math.round((totalScore + 50) * 2);
    return Math.max(0, Math.min(100, normalizedScore));
  };

  // When quiz is marked completed, show results
  useEffect(() => {
    if (state.completed && questions.length > 0) {
      const finalScore = calculateFinalScore();
      setShowResults(true);
      setQuizPhase("results");
    }
  }, [state.completed, questions]);

  if (quizPhase === "start") {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <h2>DBS Assessment</h2>
        <p style={{ color: "var(--text-secondary)", margin: "20px 0" }}>
          Answer 10 random questions to assess your Digital Behavior Score
        </p>
        <button
          onClick={() => setQuizPhase("start")}
          style={{
            padding: "12px 24px",
            backgroundColor: "var(--accent-primary)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "15px",
          }}
        >
          Start Assessment
        </button>
      </div>
    );
  }

  if (quizPhase === "results") {
    const finalScore = calculateFinalScore();
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <h2 style={{ marginBottom: "16x" }}>DBS Assessment Complete</h2>
        <p style={{ fontSize: "24px", fontWeight: 700, margin: "10px 0" }}>
          {finalScore}
        </p>
        <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
          Based on your behavioral assessment
        </p>
        <button
          onClick={() => setState((s) => ({ ...s, completed: false }))}
          style={{
            padding: "12px 24px",
            backgroundColor: "var(--accent-primary)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Retake Quiz
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <h2>DBS Assessment</h2>
        <p style={{ color: "var(--text-secondary)", margin: "20px 0" }}>
          Click start to begin the assessment
        </p>
        <button
          onClick={() => setQuizPhase("start")}
          style={{
            padding: "12px 24px",
            backgroundColor: "var(--accent-primary)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "15px",
          }}
        >
          Start Assessment
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <div
        style={{
          marginTop: "32px",
          borderTop: "1px solid var(--border-color, #e2e8f0)",
          paddingTop: "32px",
        }}
      >
        <h3 style={{ marginBottom: "16px" }}>Assessment Summary</h3>
        <p style={{ fontSize: "15px", marginBottom: "8px" }}>
          Your DBS Score: <strong>{state.score}</strong>
        </p>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
          Based on {state.answers.size} of 10 questions answered
        </p>
      </div>
      <div>
        {questions.map((question) => {
          const selectedOptionId = state.answers.get(question.id);
          return (
            <QuizQuestion
              key={question.id}
              question={question.question}
              options={question.options}
              onSelect={(optionId) => handleAnswerSelect(question.id, optionId)}
              index={question.id - 1}
              selectedOptionId={selectedOptionId}
            />
          );
        })}
      </div>
      {state.answers.size > 0 && !showResults && (
        <button
          onClick={() => setShowResults(true)}
          style={{
            marginTop: "24px",
            width: "100%",
            padding: "12px",
            backgroundColor: "var(--accent-primary)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "15px",
          }}
        >
          View Results
        </button>
      )}
    </div>
  );
};

export default QuizManager;