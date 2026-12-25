import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { copyText } from "../../lib/format.js";
import { Icon } from "./Button.jsx";

const FeedbackContext = createContext(() => {});
const icons = {
  success: "check_circle",
  warning: "warning",
  error: "error",
  info: "info",
};

export function FeedbackProvider({ children }) {
  const sequence = useRef(0);
  const [message, setMessage] = useState(null);
  const notify = useCallback((text, tone = "success", undo) => {
    const id = ++sequence.current;
    setMessage({ text, tone, id, undo });
    return () => setMessage((current) => current?.id === id ? null : current);
  }, []);
  return (
    <FeedbackContext.Provider value={notify}>
      {children}
      {message && (
        <m3e-snackbar
          key={message.id}
          className="app-snackbar"
          data-tone={message.tone}
          open
          dismissible
          action={message.undo ? "Undo" : undefined}
          duration={message.undo ? 0 : message.tone === "success" ? 4000 : 6500}
          close-label="Dismiss notification"
          ontoggle={(event) => {
            if (event.newState === "closed") {
              if (event.currentTarget.isActionTaken) message.undo?.();
              setMessage((current) =>
                current?.id === message.id ? null : current,
              );
            }
          }}
        >
          <span className="snackbar-message" role={message.tone === "error" ? "alert" : "status"}>
            <Icon name={icons[message.tone]} filled />
            {message.text}
          </span>
        </m3e-snackbar>
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  return useContext(FeedbackContext);
}

export function useCopy() {
  const notify = useFeedback();
  return async (text, onCopied) => {
    const ok = await copyText(text, onCopied);
    notify(
      ok
        ? "Copied to clipboard"
        : "Couldn’t copy. Select the text and copy it manually.",
      ok ? "success" : "warning",
    );
  };
}
