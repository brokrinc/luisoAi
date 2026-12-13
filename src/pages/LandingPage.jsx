import { useLayoutEffect, useRef } from "react";
import markup from "../content/markup.html?raw";
import { bootLanding } from "../behaviors/boot"; import { bootLogoAnimation } from "../behaviors/logoAnimation";
import AuthPanel from "../components/AuthPanel";

export default function LandingPage() {
const hostRef = useRef(null);
useLayoutEffect(() => {
const host = hostRef.current;
if (!host) return undefined;
host.innerHTML = markup;
bootLanding(); const stopLogoAnimation = bootLogoAnimation();
return () => {
stopLogoAnimation(); delete document.documentElement.dataset.luisoBooted;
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
