
import { useState } from "react";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Create a unique session ID
  const [sessionId, setSessionId] = useState(
    () => crypto.randomUUID()
  );

  // Send message to FastAPI
  const handleSend = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    // Display user's message
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage
      }
    ]);

    setMessage("");
    setLoading(true);

    try {
      // Send request to backend
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: userMessage,
            session_id: sessionId
          })
        }
      );

      // Check for HTTP errors
      if (!response.ok) {
        throw new Error(
          `Server error: ${response.status}`
        );
      }

      // Convert response into JavaScript object
      const data = await response.json();

      // Display AI response
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer
        }
      ]);

    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, something went wrong. Please check whether the backend server is running."
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  // Start a new conversation
  const handleNewChat = () => {
    setMessages([]);
    setMessage("");
    setSessionId(crypto.randomUUID());
  };

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <h2>AI Assistant</h2>

        <button
          className="new-chat"
          onClick={handleNewChat}
        >
          + New Chat
        </button>

        <div className="sidebar-bottom">
          <p>AI Personal Assistant</p>
          <span>Powered by Qwen</span>
        </div>

      </aside>

      {/* Main Chat Area */}
      <main className="chat-container">

        {/* Header */}
        <header className="chat-header">
          <h3>Personal Assistant</h3>
          <span className="status">● Online</span>
        </header>

        {/* Messages */}
        <section className="chat-messages">

          {messages.length === 0 ? (

            <div className="welcome">
              <h1>How can I help you today?</h1>
              <p>
                Ask me anything. I'll help you find answers.
              </p>
            </div>

          ) : (

            messages.map((msg, index) => (
              <div
                key={index}
                className={`message ${msg.role}`}
              >
                {msg.content}
              </div>
            ))

          )}

          {/* Loading indicator */}
          {loading && (
            <div className="message assistant">
              Thinking...
            </div>
          )}

        </section>

        {/* Message Input */}
        <div className="input-container">

          <input
            type="text"
            placeholder="Ask anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSend();
              }
            }}
            disabled={loading}
          />

          <button
            onClick={handleSend}
            disabled={loading || !message.trim()}
          >
            {loading ? "Sending..." : "Send"}
          </button>

        </div>

      </main>

    </div>
  );
}

export default App;
