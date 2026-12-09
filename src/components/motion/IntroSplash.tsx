import type { CSSProperties } from "react";

/**
 * Opening transition. It is plain HTML + CSS (no client JavaScript), so it can never
 * block the page. A tiny inline script decides whether to show it:
 * only on the first page load of a browser session.
 */
const INTRO_SCRIPT = `try{if(!sessionStorage.getItem("nexus-intro")){sessionStorage.setItem("nexus-intro","1");document.documentElement.classList.add("show-intro")}}catch(e){}`;

const WORD = "NEXUS";

export default function IntroSplash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div className="nx-intro" aria-hidden="true">
        <div className="nx-intro-word">
          {WORD.split("").map((letter, index) => (
            <span key={index} style={{ "--i": index } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        <div className="nx-intro-line" />
      </div>
    </>
  );
}