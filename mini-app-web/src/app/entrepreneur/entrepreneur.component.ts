import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';

import { DashboardComponent } from '../dashboard/dashboard.component';
import { Entrepreneur, EvolutionGroupe } from '../entrepreneur.model';
import { EntrepreneurService } from '../entrepreneur.service';

const montant = () => new FormControl<number | null>(null, Validators.pattern(/^\d+$/));

const SECTIONS = [
  { id: 'groupe', libelle: 'Évolution du groupe' },
  { id: 'tableau-de-bord', libelle: 'Tableau de bord' },
  { id: 'ajouter', libelle: 'Ajouter un entrepreneur' },
  { id: 'liste', libelle: 'Tous les entrepreneurs' },
];

const normaliser = (texte: string) =>
  texte.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();

@Component({
  selector: 'app-entrepreneur',
  imports: [ReactiveFormsModule, DecimalPipe, RouterLink, DashboardComponent],
  templateUrl: './entrepreneur.component.html',
  styleUrl: './entrepreneur.component.scss'
})
export class EntrepreneurComponent implements OnInit {
  private readonly service = inject(EntrepreneurService);
  private readonly router = inject(Router);

  readonly section = input<string>();
  readonly sections = SECTIONS;
  readonly active = computed(() => SECTIONS.find((s) => s.id === this.section()) ?? SECTIONS[0]);
  readonly titre = computed(() =>
    this.active().id === 'ajouter' && this.editingId() !== null
      ? "Modifier l'entrepreneur"
      : this.active().libelle,
  );

  readonly entrepreneurs = signal<Entrepreneur[]>([]);
  readonly groupe = signal<EvolutionGroupe | null>(null);
  readonly recherche = signal('');
  readonly filtres = computed(() => {
    const recherche = normaliser(this.recherche());
    return this.entrepreneurs().filter((e) => normaliser(e.name ?? '').includes(recherche));
  });
  readonly editingId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    depart: montant(),
    miParcours: montant(),
    finDeParcours: montant(),
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      entrepreneurs: this.service.getAll(),
      groupe: this.service.getEvolutionGroupe(),
    }).subscribe({
      next: ({ entrepreneurs, groupe }) => {
        this.entrepreneurs.set(entrepreneurs);
        this.groupe.set(groupe);
        this.error.set(null);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les données. Vérifiez que le backend est démarré.');
        this.loading.set(false);
      },
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const data = { ...value, name: value.name.trim() };
    const id = this.editingId();
    this.run(
      id === null ? this.service.create(data) : this.service.update(id, data),
      "L'enregistrement a échoué.",
      () => {
        this.recherche.set('');
        this.closeForm();
      },
    );
  }

  edit(entrepreneur: Entrepreneur): void {
    const { name, depart, miParcours, finDeParcours } = entrepreneur;
    this.editingId.set(entrepreneur.id);
    this.form.reset({ name: name ?? '', depart, miParcours, finDeParcours });
    this.router.navigate(['/ajouter']);
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset();
  }

  closeForm(): void {
    this.resetForm();
    this.router.navigate(['/liste']);
  }

  openSection(id: string): void {
    if (id === 'ajouter' && this.editingId() !== null) {
      this.resetForm();
    }
  }

  remove(entrepreneur: Entrepreneur): void {
    if (!confirm(`Supprimer ${entrepreneur.name} ?`)) {
      return;
    }
    this.run(this.service.delete(entrepreneur.id), 'La suppression a échoué.', () => {
      if (this.editingId() === entrepreneur.id) {
        this.resetForm();
      }
    });
  }

  private run(request: Observable<unknown>, message: string, onSuccess: () => void): void {
    this.saving.set(true);
    this.error.set(null);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        onSuccess();
        this.load();
      },
      error: () => {
        this.saving.set(false);
        this.error.set(message);
      },
    });
  }
}
