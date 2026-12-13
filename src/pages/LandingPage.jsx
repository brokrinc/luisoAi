import { useLayoutEffect, useRef } from "react";
import markup from "../content/markup.html?raw";
import { bootLanding } from "../behaviors/boot";
import { initLogoChatFix } from "../behaviors/logoChatFix";
import AuthPanel from "../components/AuthPanel";

export default function LandingPage() {
  const hostRef = useRef(null);
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    host.innerHTML = markup;
    bootLanding();
    initLogoChatFix();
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
