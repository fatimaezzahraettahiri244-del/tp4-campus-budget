import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type CarteDepenseProps = {
  depense: Depense;
  enEdition: boolean;
  onBasculerValidation: (id: number) => void;
  onCommencerEdition: (depense: Depense) => void;
  onSupprimer: (id: number) => void;
};

const BUDGET_INITIAL = 200;
const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

function CarteDepense({
  depense,
  enEdition,
  onBasculerValidation,
  onCommencerEdition,
  onSupprimer,
}: CarteDepenseProps) {
  return (
    <View style={[styles.carte, enEdition && styles.carteEnEdition]}>
      <View style={styles.ligneHautCarte}>
        <Text style={styles.titreCarte}>
          {depense.libelle} : {depense.montant} MAD
        </Text>
        <Text style={styles.badgeCategorie}>{depense.categorie}</Text>
      </View>

      <Text style={depense.validee ? styles.statutValide : styles.statutAttente}>
        {depense.validee ? 'Validée' : 'En attente'}
      </Text>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onBasculerValidation(depense.id)}
          style={styles.boutonAction}
        >
          <Text style={styles.texteAction}>
            {depense.validee ? 'Remettre en attente' : 'Valider'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => onCommencerEdition(depense)}
          style={styles.boutonAction}
        >
          <Text style={styles.texteAction}>Modifier</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => onSupprimer(depense.id)}
          style={[styles.boutonAction, styles.boutonSupprimer]}
        >
          <Text style={styles.texteSupprimer}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const [libelleSaisi, setLibelleSaisi] = useState('');
  const [montantSaisi, setMontantSaisi] = useState('');
  const [categorieChoisie, setCategorieChoisie] = useState<Categorie>('Cours');
  const [idEdition, setIdEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');
  const [erreur, setErreur] = useState('');

  // Calculs statistiques sur l'ensemble des dépenses (indépendants du filtre)
  const totalGeneral = depenses.reduce((somme, d) => somme + d.montant, 0);
  const totalValide = depenses
    .filter((d) => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);
  const totalAttente = depenses
    .filter((d) => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);
  const differenceBudget = BUDGET_INITIAL - totalGeneral;

  // Filtrage uniquement pour l'affichage de la liste
  const depensesVisibles =
    filtre === 'Toutes' ? depenses : depenses.filter((d) => !d.validee);

  function reinitialiserFormulaire() {
    setLibelleSaisi('');
    setMontantSaisi('');
    setCategorieChoisie('Cours');
    setIdEdition(null);
    setErreur('');
  }

  function validerEtEnregistrer() {
    const libellePropre = libelleSaisi.trim();
    if (libellePropre.length === 0) {
      setErreur('Veuillez saisir un libellé valide.');
      return;
    }

    const montantNormalise = montantSaisi.trim().replace(',', '.');
    if (montantNormalise.length === 0) {
      setErreur('Veuillez saisir un montant.');
      return;
    }

    // Vérifie que le format est un nombre positif avec au maximum 2 décimales
    if (!/^\d+(\.\d{1,2})?$/.test(montantNormalise)) {
      setErreur(
        'Montant invalide : saisissez un nombre positif avec 2 décimales maximum (ex. 12,5).',
      );
      return;
    }

    const montantNumerique = Number(montantNormalise);
    if (Number.isNaN(montantNumerique) || montantNumerique <= 0) {
      setErreur('Le montant doit être strictement supérieur à 0 MAD.');
      return;
    }

    if (idEdition !== null) {
      // Mode modification : on conserve l'id et le statut validee
      setDepenses((precedentes) =>
        precedentes.map((d) =>
          d.id === idEdition
            ? {
                ...d,
                libelle: libellePropre,
                montant: montantNumerique,
                categorie: categorieChoisie,
              }
            : d,
        ),
      );
    } else {
      // Mode ajout : nouvelle dépense en attente avec identifiant unique
      setDepenses((precedentes) => {
        const nouvelId =
          precedentes.reduce((max, d) => Math.max(max, d.id), 0) + 1;
        return [
          ...precedentes,
          {
            id: nouvelId,
            libelle: libellePropre,
            montant: montantNumerique,
            categorie: categorieChoisie,
            validee: false,
          },
        ];
      });
    }

    reinitialiserFormulaire();
  }

  function commencerEdition(depense: Depense) {
    setIdEdition(depense.id);
    setLibelleSaisi(depense.libelle);
    setMontantSaisi(String(depense.montant));
    setCategorieChoisie(depense.categorie);
    setErreur('');
  }

  function basculerValidation(id: number) {
    setDepenses((precedentes) =>
      precedentes.map((d) =>
        d.id === id ? { ...d, validee: !d.validee } : d,
      ),
    );
  }

  function supprimerDepense(id: number) {
    setDepenses((precedentes) => precedentes.filter((d) => d.id !== id));
    // Si l'élément supprimé était en cours d'édition, on réinitialise le formulaire
    if (idEdition === id) {
      reinitialiserFormulaire();
    }
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={depensesVisibles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CarteDepense
            depense={item}
            enEdition={idEdition === item.id}
            onBasculerValidation={basculerValidation}
            onCommencerEdition={commencerEdition}
            onSupprimer={supprimerDepense}
          />
        )}
        ListHeaderComponent={
          <View style={styles.entete}>
            <View style={styles.banniere}>
              <Text style={styles.titre}>CampusBudget</Text>
              <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>
            </View>

            {/* Zone de statistiques */}
            <View style={styles.carteStats}>
              <Text style={styles.statPrincipale}>
                Total : {totalGeneral} MAD ({depenses.length} dépense
                {depenses.length > 1 ? 's' : ''})
              </Text>
              <Text
                style={
                  differenceBudget >= 0 ? styles.budgetOk : styles.budgetDepasse
                }
              >
                {differenceBudget >= 0
                  ? `Budget restant : ${differenceBudget} MAD`
                  : `Budget dépassé de ${Math.abs(differenceBudget)} MAD`}
              </Text>
              <Text style={styles.statDetail}>
                Validé : {totalValide} MAD | En attente : {totalAttente} MAD
              </Text>
            </View>

            {/* Formulaire Ajout / Modification */}
            <View style={styles.formulaire}>
              <Text style={styles.titreSection}>
                {idEdition !== null
                  ? 'Modifier la dépense'
                  : 'Nouvelle dépense'}
              </Text>

              <TextInput
                placeholder="Libellé (ex. Photocopies)"
                value={libelleSaisi}
                onChangeText={setLibelleSaisi}
                style={styles.champ}
              />

              <TextInput
                placeholder="Montant en MAD (ex. 12,5)"
                value={montantSaisi}
                onChangeText={setMontantSaisi}
                keyboardType="decimal-pad"
                style={styles.champ}
              />

              <View style={styles.rangeeCategories}>
                {CATEGORIES.map((cat) => {
                  const active = categorieChoisie === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setCategorieChoisie(cat)}
                      style={[
                        styles.boutonCategorie,
                        active && styles.boutonCategorieActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.texteCategorie,
                          active && styles.texteCategorieActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {erreur.length > 0 && (
                <Text style={styles.messageErreur}>{erreur}</Text>
              )}

              <View style={styles.rangeeValidation}>
                <Pressable
                  onPress={validerEtEnregistrer}
                  style={styles.boutonPrincipal}
                >
                  <Text style={styles.texteBoutonPrincipal}>
                    {idEdition !== null ? 'Enregistrer' : 'Ajouter'}
                  </Text>
                </Pressable>

                {idEdition !== null && (
                  <Pressable
                    onPress={reinitialiserFormulaire}
                    style={styles.boutonAnnuler}
                  >
                    <Text style={styles.texteAnnuler}>Annuler</Text>
                  </Pressable>
                )}
              </View>
            </View>

            {/* Filtres d'affichage */}
            <View style={styles.rangeeFiltres}>
              {(['Toutes', 'En attente'] as const).map((option) => {
                const actif = filtre === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setFiltre(option)}
                    style={[
                      styles.boutonFiltre,
                      actif && styles.boutonFiltreActif,
                    ]}
                  >
                    <Text
                      style={[
                        styles.texteFiltre,
                        actif && styles.texteFiltreActif,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}>
            {depenses.length === 0
              ? 'Aucune dépense enregistrée.'
              : 'Aucune dépense en attente.'}
          </Text>
        }
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F2F6FC', paddingTop: 44 },
  contenu: { paddingHorizontal: 16, paddingBottom: 32 },
  entete: { marginBottom: 12 },
  banniere: {
    backgroundColor: '#0A3687',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  titre: { fontSize: 24, fontWeight: '700', color: 'white' },
  sousTitre: { fontSize: 13, color: '#D6E4FF', marginTop: 2 },
  carteStats: {
    backgroundColor: '#E8F0FE',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#C5D9F8',
  },
  statPrincipale: { fontSize: 17, fontWeight: '700', color: '#0A3687' },
  budgetOk: {
    fontSize: 15,
    fontWeight: '600',
    color: '#167049',
    marginTop: 4,
  },
  budgetDepasse: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B42318',
    marginTop: 4,
  },
  statDetail: { fontSize: 13, color: '#3E4C63', marginTop: 6 },
  formulaire: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  titreSection: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A3687',
    marginBottom: 10,
  },
  champ: {
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 8,
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#102447',
    marginBottom: 10,
  },
  rangeeCategories: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  boutonCategorie: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B8CEE8',
    alignItems: 'center',
    backgroundColor: '#F7FAFF',
  },
  boutonCategorieActive: {
    backgroundColor: '#0A3687',
    borderColor: '#0A3687',
  },
  texteCategorie: { fontSize: 13, fontWeight: '600', color: '#0A3687' },
  texteCategorieActive: { color: 'white' },
  messageErreur: {
    color: '#B42318',
    fontSize: 13,
    marginBottom: 10,
    fontWeight: '500',
  },
  rangeeValidation: { flexDirection: 'row', gap: 8 },
  boutonPrincipal: {
    flex: 1,
    backgroundColor: '#0A3687',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
  },
  texteBoutonPrincipal: { color: 'white', fontSize: 15, fontWeight: '700' },
  boutonAnnuler: {
    backgroundColor: '#EEF2F8',
    borderRadius: 8,
    paddingVertical: 11,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  texteAnnuler: { color: '#3E4C63', fontSize: 14, fontWeight: '600' },
  rangeeFiltres: {
    flexDirection: 'row',
    backgroundColor: '#E2EBF8',
    borderRadius: 10,
    padding: 4,
  },
  boutonFiltre: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  boutonFiltreActif: { backgroundColor: 'white' },
  texteFiltre: { fontSize: 14, fontWeight: '600', color: '#4A5B78' },
  texteFiltreActif: { color: '#0A3687' },
  carte: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  carteEnEdition: {
    borderColor: '#0A3687',
    borderWidth: 2,
  },
  ligneHautCarte: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  titreCarte: { fontSize: 16, fontWeight: '700', color: '#102447', flex: 1 },
  badgeCategorie: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0A3687',
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statutValide: {
    fontSize: 13,
    color: '#167049',
    fontWeight: '600',
    marginBottom: 10,
  },
  statutAttente: {
    fontSize: 13,
    color: '#995B19',
    fontWeight: '600',
    marginBottom: 10,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boutonAction: {
    backgroundColor: '#E8F0FE',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  texteAction: { color: '#0A3687', fontSize: 13, fontWeight: '600' },
  boutonSupprimer: { backgroundColor: '#FEECEB' },
  texteSupprimer: { color: '#B42318', fontSize: 13, fontWeight: '600' },
  vide: { textAlign: 'center', color: '#566278', marginTop: 24, fontSize: 14 },
});