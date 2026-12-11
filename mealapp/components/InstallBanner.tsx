"use client";

import { useEffect, useState } from "react";

// Sur iPhone, l'installation passe par Safari > Partager > « Sur l'écran d'accueil ».
export default function InstallBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/.test(ua);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem("install-banner-dismissed") === "1";
    } catch {}
    // Lecture de navigator/localStorage impossible côté serveur : on décide après le montage
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(isIOS && !standalone && !dismissed);
  }, []);

  if (!show) return null;

  return (
    <div className="mb-5 rounded-xl bg-orange-50 p-4 text-sm text-orange-900">
      <p className="font-semibold">Installe l’app sur ton iPhone</p>
      <p className="mt-1">
        Appuie sur le bouton <strong>Partager</strong> (carré avec une flèche) dans Safari, puis sur{" "}
        <strong>« Sur l’écran d’accueil »</strong>.
      </p>
      <button
        className="mt-2 font-medium underline"
        onClick={() => {
          try {
            localStorage.setItem("install-banner-dismissed", "1");
          } catch {}
          setShow(false);
        }}
      >
        Compris
      </button>
    </div>
  );
}
