import { isQuiet, setQuiet } from "./sound.ts";

const say = document.querySelector<HTMLButtonElement>("#say");
const quiet = document.querySelector<HTMLButtonElement>("#quiet");

// chrome loads its voices late, so ask early
if ("speechSynthesis" in window) speechSynthesis.getVoices();
else if (say) say.disabled = true;

say?.addEventListener("click", () => {
  const voices = speechSynthesis.getVoices();
  const turkish = voices.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("tr"));
  // no turkish voice on this machine? then write it like an english person would need it
  const words = new SpeechSynthesisUtterance(turkish ? "Hicret" : "hij ret");
  words.lang = turkish ? "tr-TR" : "en-CA";
  if (turkish) words.voice = turkish;
  words.rate = 0.8;
  speechSynthesis.cancel();
  speechSynthesis.speak(words);
});

const show = () => {
  if (!quiet) return;
  quiet.textContent = isQuiet() ? "Sound off" : "Sound on";
  quiet.setAttribute("aria-pressed", String(isQuiet()));
};
quiet?.addEventListener("click", () => {
  setQuiet(!isQuiet());
  show();
});
show();

const copy = document.querySelector<HTMLButtonElement>("#copy");
copy?.addEventListener("click", async () => {
  const before = copy.textContent;
  try {
    await navigator.clipboard.writeText(copy.dataset.mail ?? "");
    copy.textContent = "Copied, talk soon";
  } catch {
    copy.textContent = "Your browser said no";
  }
  setTimeout(() => {
    copy.textContent = before;
  }, 2400);
});

document.querySelector("#print")?.addEventListener("click", () => print());
