import { DecimalPipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';

import { Entrepreneur } from '../entrepreneur.model';

const COULEURS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#6a4ce2'];
const COULEUR_AUTRE = '#7b8794';
const ETAPES = ['Départ', 'Mi-parcours', 'Fin'];
const CADRE = { gauche: 64, droite: 616, haut: 16, bas: 264 };

interface Point {
  etape: number;
  valeur: number;
  x: number;
  y: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  readonly entrepreneurs = input.required<Entrepreneur[]>();

  readonly cadre = CADRE;
  readonly etapes = ETAPES.map((nom, i) => ({
    nom,
    x: CADRE.gauche + 40 + (i * (CADRE.droite - CADRE.gauche - 80)) / (ETAPES.length - 1),
  }));
  readonly etapeActive = signal<number | null>(null);
  private readonly masques = signal<ReadonlySet<number>>(new Set());

  readonly series = computed(() =>
    this.entrepreneurs().map((e, i) => {
      const gain = e.depart === null || e.finDeParcours === null ? null : e.finDeParcours - e.depart;
      return {
        id: e.id,
        nom: e.name,
        valeurs: [e.depart, e.miParcours, e.finDeParcours],
        gain,
        symbole: gain === null ? '○' : gain > 0 ? '▲' : gain < 0 ? '▼' : '■',
        couleur: COULEURS[i] ?? COULEUR_AUTRE,
        visible: !this.masques().has(e.id),
      };
    }),
  );

  readonly enHausse = computed(() => this.series().filter((s) => (s.gain ?? 0) > 0).length);

  readonly meilleur = computed(() =>
    this.series().reduce<{ nom: string; gain: number } | null>(
      (max, s) =>
        s.gain !== null && s.gain > (max?.gain ?? 0) ? { nom: s.nom, gain: s.gain } : max,
      null,
    ),
  );

  private readonly visibles = computed(() => this.series().filter((s) => s.visible));

  private readonly echelle = computed(() => {
    const valeurs = this.visibles().flatMap((s) => s.valeurs.filter((v) => v !== null));
    const min = Math.min(0, ...valeurs);
    const max = Math.max(1, ...valeurs);
    const brut = (max - min) / 5;
    const puissance = 10 ** Math.floor(Math.log10(brut));
    const facteur = [1, 2, 5, 10].find((f) => f * puissance >= brut) ?? 10;
    const pas = Math.max(1, facteur * puissance);
    return { bas: Math.floor(min / pas) * pas, haut: Math.ceil(max / pas) * pas, pas };
  });

  readonly graduations = computed(() => {
    const { bas, haut, pas } = this.echelle();
    return Array.from({ length: Math.round((haut - bas) / pas) + 1 }, (_, i) => {
      const valeur = bas + i * pas;
      return { valeur, y: this.positionY(valeur) };
    });
  });

  readonly courbes = computed(() =>
    this.visibles().map((s) => {
      const points: Point[] = s.valeurs.flatMap((valeur, etape) =>
        valeur === null
          ? []
          : [{ etape, valeur, x: this.etapes[etape].x, y: this.positionY(valeur) }],
      );
      const segments = points.slice(1).map((fin, i) => ({
        debut: points[i],
        fin,
        incomplet: fin.etape - points[i].etape > 1,
      }));
      return { ...s, points, segments };
    }),
  );

  readonly infobulle = computed(() => {
    const etape = this.etapeActive();
    if (etape === null) {
      return null;
    }
    const lignes = this.visibles()
      .map((s) => ({ id: s.id, nom: s.nom, couleur: s.couleur, valeur: s.valeurs[etape] }))
      .sort((a, b) => (b.valeur ?? -Infinity) - (a.valeur ?? -Infinity) || a.id - b.id);
    return { ...this.etapes[etape], aGauche: etape === ETAPES.length - 1, lignes };
  });

  readonly gains = computed(() => {
    const lignes = this.visibles().flatMap((s) => (s.gain === null ? [] : [{ ...s, gain: s.gain }]));
    const min = Math.min(0, ...lignes.map((l) => l.gain));
    const etendue = Math.max(0, ...lignes.map((l) => l.gain)) - min || 1;
    return lignes
      .sort((a, b) => b.gain - a.gain)
      .map((l) => ({
        ...l,
        debut: ((Math.min(0, l.gain) - min) / etendue) * 100,
        largeur: (Math.abs(l.gain) / etendue) * 100,
      }));
  });

  readonly sansGain = computed(() =>
    this.visibles()
      .filter((s) => s.gain === null)
      .map((s) => s.nom)
      .join(', '),
  );

  basculer(id: number): void {
    this.masques.update((actuels) => {
      const suivants = new Set(actuels);
      if (!suivants.delete(id)) {
        suivants.add(id);
      }
      return suivants;
    });
  }

  private positionY(valeur: number): number {
    const { bas, haut } = this.echelle();
    return CADRE.bas - ((valeur - bas) / (haut - bas)) * (CADRE.bas - CADRE.haut);
  }
}
