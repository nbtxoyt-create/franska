import React, { useState, useEffect, useRef } from "react";

// Enkel React-app utan externa komponentimporter, redo för Vite/Tailwind
const LESSONS = [
  { id: "bas1", title: "Hälsningar", items: [ { fr: "Bonjour", sv: "God dag" }, { fr: "Bonsoir", sv: "God kväll" }, { fr: "Salut", sv: "Hej" }, { fr: "Au revoir", sv: "Adjö" } ] },
  { id: "bas2", title: "Artighetsfraser", items: [ { fr: "S'il vous plaît", sv: "Snälla" }, { fr: "Merci", sv: "Tack" }, { fr: "De rien", sv: "Varsågod" }, { fr: "Excusez-moi", sv: "Ursäkta mig" } ] }
];

const STORAGE_KEY = "franska_app_progress_v1";

export default function App() {
  const [lessonId, setLessonId] = useState(LESSONS[0].id);
  const [showSv, setShowSv] = useState(false);
  const [flashIndex, setFlashIndex] = useState(0);
  const [repetitions, setRepetitions] = useState(() => loadState().repetitions || {});
  const synthRef = useRef(window.speechSynthesis);

  useEffect(() => { saveState({ repetitions }); }, [repetitions]);

  function loadState() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; } }
  function saveState(state) { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...loadState(), ...state })); }

  function speak(text) { if (!synthRef.current) return; const utter = new SpeechSynthesisUtterance(text); utter.lang = "fr-FR"; synthRef.current.cancel(); synthRef.current.speak(utter); }
  function toggleKnown(item) { setRepetitions(prev => ({ ...prev, [item.fr]: (prev[item.fr] || 0) + 1 })); }
  function currentLesson() { return LESSONS.find(l => l.id === lessonId); }
  function nextFlash() { setFlashIndex(i => (i + 1) % currentLesson().items.length); }
  function prevFlash() { setFlashIndex(i => (i - 1 + currentLesson().items.length) % currentLesson().items.length); }
  function pickFlashItem() { const items = [...currentLesson().items]; items.sort((a,b) => (repetitions[a.fr]||0)-(repetitions[b.fr]||0)); return items[flashIndex % items.length]; }
  const flashItem = pickFlashItem();

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between mb-6">
          <div>
            <h1 className="text-3xl font-semibold">Lär dig franska</h1>
            <p className="text-sm text-gray-600">Kortlektioner, flashcards, uttal och quiz</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 border rounded" onClick={() => setShowSv(s => !s)}>Visa översättning</button>
            <button className="p-2 border rounded" onClick={() => { localStorage.removeItem(STORAGE_KEY); setRepetitions({}); alert('Progress återställd'); }}>Återställ</button>
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <section>
            <div className="mb-4">
              <h2 className="font-medium mb-2">Lektioner</h2>
              {LESSONS.map(l => (
                <button key={l.id} className={`w-full text-left p-2 mb-1 rounded ${l.id===lessonId?'bg-gray-100':''}`} onClick={() => { setLessonId(l.id); setFlashIndex(0); }}>{l.title}</button>
              ))}
            </div>
            <div>
              <h3 className="font-medium mb-1">Progress</h3>
              <p>Ord repeterade: {Object.keys(repetitions).length}</p>
            </div>
          </section>

          <section className="md:col-span-2">
            <div className="mb-4 p-4 border rounded bg-white">
              <h2 className="text-xl font-semibold">{currentLesson().title}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                {currentLesson().items.map(it => (
                  <div key={it.fr} className="p-3 border rounded">
                    <div className="text-lg font-medium">{it.fr}</div>
                    {showSv && <div>{it.sv}</div>}
                    <div className="flex gap-2 mt-2">
                      <button className="p-1 border rounded" onClick={() => speak(it.fr)}>Uttal</button>
                      <button className="p-1 border rounded" onClick={() => toggleKnown(it)}>Jag kan</button>
                    </div>
                    <div className="text-xs mt-1">Rep: {repetitions[it.fr] || 0}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border rounded bg-white">
              <h3 className="font-medium mb-2">Flashcard</h3>
              <div className="flex items-center gap-3">
                <button className="p-2 border rounded" onClick={prevFlash}>Föregående</button>
                <div className="flex-1 p-6 border rounded text-center bg-gray-50">
                  <div className="text-2xl font-semibold">{flashItem.fr}</div>
                  {showSv && <div className="mt-2 text-lg">{flashItem.sv}</div>}
                  <div className="text-sm mt-1">Repetitioner: {repetitions[flashItem.fr]||0}</div>
                </div>
                <button className="p-2 border rounded" onClick={nextFlash}>Nästa</button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
