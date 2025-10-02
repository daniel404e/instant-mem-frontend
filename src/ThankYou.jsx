import React, { useEffect } from "react";
import "./ThankYou.css";

function ThankYou() {
  useEffect(() => {
    const closeWindow = () => {
      try {
        // Best-case: popup opened by your app
        window.close();

        // Fallbacks for browsers that refuse to close self
        // Attempt to replace and close
        window.open("", "_self");
        window.close();
      } catch (_) {
        /* ignore */
      }
    };

    const timer = setTimeout(closeWindow, 10_000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="thankyou-root">
      <div className="thankyou-frame">
        <header className="ty-header">
          <div className="ty-dot" aria-hidden />
          <div className="ty-title">Thank you</div>
        </header>

        <main className="ty-content">
          <h1>All set.</h1>
          <p>
            Thanks for sharing your data, mane.<br />
            You can close this tab now.
          </p>
          <button
            className="ty-button"
            onClick={() => {
              try {
                window.close();
                window.open("", "_self");
                window.close();
              } catch (_) {}
            }}
          >
            Close Now
          </button>
          <div className="ty-footnote">This window will close automatically in ~10s.</div>
        </main>
      </div>
    </div>
  );
}

export default ThankYou;