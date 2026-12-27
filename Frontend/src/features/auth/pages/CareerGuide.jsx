import { useEffect, useRef, useState } from "react";
import { MessageCircleQuestionMark, SendHorizontal, X } from "lucide-react";
import { AIConsent, Alert } from "../../../components/ui";
import { messageFrom } from "../../../lib/format";
import { askCareerAssistant } from "../services/auth.api";

const WELCOME_MESSAGE = {
  role: "assistant",
  content: "Namaste! Ask me about interviews, your resume, planning a career, or how to use Career Sathi.",
};

const QUICK_QUESTIONS = ["How do I choose between two careers?", "What does the match score mean?", "What should I ask in an interview?"];

function CareerGuide() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [question, setQuestion] = useState("");
  const [consentToAI, setConsentToAI] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endOfMessages = useRef(null);
  const launcher = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    if (open) endOfMessages.current?.scrollIntoView({ block: "nearest" });
  }, [messages, open]);

  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); }, [open]);

  const close = () => {
    setOpen(false);
    launcher.current?.focus();
  };

  const onAsk = async (event) => {
    event.preventDefault();
    const content = question.trim();
    if (!content || !consentToAI || sending) return;

    const previousMessages = messages;
    const userMessage = { role: "user", content };
    // The welcome copy is UI only; send actual turns so Gemini receives a user-first chat history.
    const conversation = previousMessages.filter((message) => message !== WELCOME_MESSAGE);
    const history = [...conversation.slice(-10), userMessage];
    setMessages([...previousMessages, userMessage]);
    setQuestion("");
    setError("");
    setSending(true);
    try {
      const { answer } = await askCareerAssistant({ messages: history, consentToAI });
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
    } catch (requestError) {
      setMessages(previousMessages);
      setQuestion(content);
      setError(messageFrom(requestError, "I couldn't get an answer right now. Please try again."));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button className="guide-launcher" type="button" ref={launcher} onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="career-guide-panel">
        <MessageCircleQuestionMark aria-hidden="true" /><span>Ask the guide</span>
      </button>
      {open && (
        <aside className="guide" id="career-guide-panel" aria-label="Career guide" onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
          <header><div><h2>Career guide</h2><p>Answers are written by AI</p></div><button type="button" className="icon-btn" onClick={close} aria-label="Close guide"><X aria-hidden="true" /></button></header>
          <div className="guide-messages" aria-live="polite" aria-relevant="additions text">
            {messages.map((message, index) => <p className={message.role === "user" ? "is-user" : undefined} key={`${message.role}-${index}`}>{message.content}</p>)}
            {sending && <p role="status">Thinking…</p>}
            {messages.length === 1 && !sending && <div className="guide-suggestions">{QUICK_QUESTIONS.map((item) => <button key={item} type="button" onClick={() => { setQuestion(item); input.current?.focus(); }}>{item}</button>)}</div>}
            <div ref={endOfMessages} />
          </div>
          <form onSubmit={onAsk}>
            <Alert>{error}</Alert>
            {!consentToAI || messages.length === 1 ? <AIConsent checked={consentToAI} onChange={setConsentToAI}>send my messages to Google Gemini</AIConsent> : null}
            <div className="guide-composer">
              <input ref={input} value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={1500} placeholder="Type your question" aria-label="Your question" />
              <button type="submit" className="btn btn-primary" disabled={sending || !consentToAI || !question.trim()} aria-label="Send question"><SendHorizontal aria-hidden="true" /></button>
            </div>
            <small>This chat is not saved to your account.</small>
          </form>
        </aside>
      )}
    </>
  );
}

export default CareerGuide;
