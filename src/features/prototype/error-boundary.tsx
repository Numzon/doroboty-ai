import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { captureException } from "./analytics";
import { downloadText } from "./settings";
import { STORAGE_KEY } from "./storage";

/** Replaces a blank page after an unexpected render error with recovery steps; the save stays untouched. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    captureException(error);
  }
  render() {
    return this.state.failed ? <CrashScreen /> : this.props.children;
  }
}

function CrashScreen() {
  const saved = (() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null; // Storage unavailable: nothing to download.
    }
  })();
  return (
    <main className="prototype-section mx-auto max-w-3xl py-16">
      <div role="alert" className="prototype-panel space-y-4">
        <h1>Coś poszło nie tak</h1>
        <p>Strona napotkała nieoczekiwany błąd. Twoje dane nadal są zapisane w tej przeglądarce.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Odśwież stronę.</li>
          <li>
            Jeśli błąd wraca, pobierz kopię danych, a potem w ustawieniach danych zresetuj
            scenariusz albo zaimportuj zapisaną kopię.
          </li>
        </ol>
        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={() => window.location.reload()}>
            Odśwież stronę
          </Button>
          {saved !== null && (
            <Button
              type="button"
              variant="outline"
              onClick={() => downloadText("doroboty-kopia-danych.json", saved)}
            >
              Pobierz kopię danych
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              window.location.hash = "/app/settings";
              window.location.reload();
            }}
          >
            Otwórz ustawienia danych
          </Button>
        </div>
      </div>
    </main>
  );
}
