import { useLayoutEffect, useRef } from "react";
import markup from "../content/markup.html?raw";
import { bootLanding } from "../behaviors/boot";
import { initLogoChatFix } from "../behaviors/logoChatFix"; import { initLandingExtras } from "../behaviors/landingExtras";
import AuthPanel from "../components/AuthPanel";

export default function LandingPage() {
  const hostRef = useRef(null);
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    host.innerHTML = markup;
    bootLanding();
    initLogoChatFix(); initLandingExtras();
    return () => {
      delete document.documentElement.dataset.luisoBooted;
      host.innerHTML = "";
    };
  }, []);
  return (
    <>
      <div ref={hostRef} data-luiso-landing="" />
      <AuthPanel />
    </>
  );
}
