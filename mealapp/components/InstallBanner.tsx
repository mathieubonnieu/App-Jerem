"use client";

import { useEffect, useState } from "react";

// Sur iPhone, l'installation passe par Safari > Partager > « Sur l'écran d'accueil ».
export default function InstallBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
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
    <div className="mb-6 flex items-start gap-3 rounded-3xl bg-edamame p-4 text-sm text-nori">
      <span className="text-2xl" aria-hidden>📲</span>
      <div>
        <p className="font-display text-base font-bold">Garde Pit Stop sur ton écran d’accueil</p>
        <p className="mt-1">
          Dans Safari, touche <strong>Partager</strong> (le carré avec une flèche), puis{" "}
          <strong>Sur l’écran d’accueil</strong>.
        </p>
        <button
          className="mt-2 font-semibold underline underline-offset-2"
          onClick={() => {
            try {
              localStorage.setItem("install-banner-dismissed", "1");
            } catch {}
            setShow(false);
          }}
        >
          C’est fait
        </button>
      </div>
    </div>
  );
}
