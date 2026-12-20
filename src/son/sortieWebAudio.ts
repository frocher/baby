import { notesDeLaBerceuse } from './berceuse';
import type { SortieAudio } from './lecteur';

/**
 * Sortie Web Audio : un seul AudioContext, créé au premier son (après un geste du Parent,
 * sinon le navigateur le garde suspendu), et un volume général qui s'applique aussi à ce
 * qui joue déjà. Aucune erreur audio ne doit gêner la partie : tout échec reste silencieux.
 */
export function creerSortieWebAudio(): SortieAudio {
  let contexte: AudioContext | undefined;
  let general: GainNode | undefined;
  let volume = 0;
  let musique: { gain: GainNode; oscillateurs: OscillatorNode[] } | undefined;
  const tampons = new Map<string, Promise<AudioBuffer>>();

  function ouvrir(): { contexte: AudioContext; general: GainNode } | undefined {
    if (typeof AudioContext === 'undefined') return undefined;
    if (!contexte || !general) {
      contexte = new AudioContext();
      general = contexte.createGain();
      general.gain.value = volume;
      general.connect(contexte.destination);
    }
    if (contexte.state === 'suspended') contexte.resume().catch(() => {});
    return { contexte, general };
  }

  // Les sons partent après l'enregistrement, hors du geste du Parent : certains navigateurs
  // (Safari iOS) refuseraient alors de démarrer l'audio. On l'ouvre donc dès le premier geste.
  if (typeof document !== 'undefined') {
    const deverrouiller = () => {
      try {
        ouvrir();
      } catch {
        // pas de son, tant pis
      }
    };
    for (const geste of ['pointerdown', 'keydown'] as const) {
      document.addEventListener(geste, deverrouiller, { capture: true, passive: true });
    }
  }

  function charger(contexte: AudioContext, fichier: string): Promise<AudioBuffer> {
    let tampon = tampons.get(fichier);
    if (!tampon) {
      tampon = fetch(new URL(fichier, document.baseURI))
        .then((reponse) => reponse.arrayBuffer())
        .then((donnees) => contexte.decodeAudioData(donnees));
      tampon.catch(() => tampons.delete(fichier));
      tampons.set(fichier, tampon);
    }
    return tampon;
  }

  function arreterMusique() {
    if (!musique) return;
    const { gain, oscillateurs } = musique;
    musique = undefined;
    for (const oscillateur of oscillateurs) {
      try {
        oscillateur.stop();
      } catch {
        // déjà arrêté
      }
    }
    gain.disconnect();
  }

  return {
    regler(nouveau) {
      volume = nouveau;
      if (contexte && general) general.gain.setValueAtTime(volume, contexte.currentTime);
    },

    jouerFichier(fichier) {
      try {
        const audio = ouvrir();
        if (!audio) return;
        charger(audio.contexte, fichier)
          .then((tampon) => {
            const source = audio.contexte.createBufferSource();
            source.buffer = tampon;
            source.connect(audio.general);
            source.start();
          })
          .catch(() => {});
      } catch {
        // pas de son, tant pis
      }
    },

    jouerBerceuse() {
      try {
        const audio = ouvrir();
        if (!audio) return;
        arreterMusique();
        const { contexte: ctx } = audio;
        const gain = ctx.createGain();
        gain.gain.value = 0.6;
        gain.connect(audio.general);
        const depart = ctx.currentTime + 0.1;
        const oscillateurs: OscillatorNode[] = [];
        for (const note of notesDeLaBerceuse()) {
          // Lame de boîte à musique : une octave plus haut, attaque nette, extinction lente,
          // avec un partiel aigu léger qui donne le timbre métallique.
          for (const [multiple, force] of [[2, 0.5], [8.4, 0.06]] as const) {
            const oscillateur = ctx.createOscillator();
            const enveloppe = ctx.createGain();
            const debut = depart + note.debut;
            const extinction = Math.max(1.2, note.duree * 1.5);
            oscillateur.type = 'sine';
            oscillateur.frequency.value = note.frequence * multiple;
            enveloppe.gain.setValueAtTime(0.0001, debut);
            enveloppe.gain.exponentialRampToValueAtTime(force, debut + 0.005);
            enveloppe.gain.exponentialRampToValueAtTime(0.0001, debut + extinction);
            oscillateur.connect(enveloppe).connect(gain);
            oscillateur.start(debut);
            oscillateur.stop(debut + extinction + 0.05);
            oscillateurs.push(oscillateur);
          }
        }
        musique = { gain, oscillateurs };
      } catch {
        // pas de son, tant pis
      }
    },

    arreterMusique,
  };
}
