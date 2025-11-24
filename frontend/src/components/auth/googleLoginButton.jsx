import { useEffect, useRef } from "react";

export default function GoogleLoginButton({ onSuccess, text = "signin_with" }) {
  const divRef = useRef(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    const id = "google-identity-services";
    if (!document.getElementById(id)) {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.id = id;
      s.onload = () => init();
      document.head.appendChild(s);
    } else {
      init();
    }

    function init() {
      // eslint-disable-next-line no-undef
      if (!window.google || !window.google.accounts || !divRef.current) return;
      // eslint-disable-next-line no-undef
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (resp) => {
          const token = resp?.credential;
          if (token && onSuccess) onSuccess(token);
        },
      });
      // eslint-disable-next-line no-undef
      window.google.accounts.id.renderButton(divRef.current, { theme: "outline", size: "large", text });
    }
  }, [clientId, onSuccess, text]);

  if (!clientId) return null;
  return <div ref={divRef} />;
}

