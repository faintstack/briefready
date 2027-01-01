import React, { useState } from "react";
export default function Copy({ label, text }: { label: string; text: string }) {
  const [status, setStatus] = useState("");
  return (
    <div>
      <button
        disabled={!text}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setStatus("Copied");
          } catch {
            setStatus(
              "Clipboard unavailable. Select and copy the text manually.",
            );
          }
        }}
        onBlur={() => setStatus("")}
      >
        {label}
      </button>{" "}
      <small aria-live="polite">{status}</small>
      {status.startsWith("Clipboard") && (
        <textarea
          className="manualCopy"
          aria-label={label + " manually"}
          readOnly
          rows={5}
          value={text}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}
