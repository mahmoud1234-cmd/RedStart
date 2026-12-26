export interface EntrepreneurRequest {
  name: string;
  depart: number | null;
  miParcours: number | null;
  finDeParcours: number | null;
}

export interface Entrepreneur extends EntrepreneurRequest {
  id: number;
  evolution: number | null;
}

export interface EvolutionGroupe {
  nombreEntrepreneurs: number;
  totalDepart: number;
  totalFinDeParcours: number;
  evolution: number | null;
}
