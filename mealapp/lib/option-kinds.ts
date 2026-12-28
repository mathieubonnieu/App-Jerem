// Catégories d'options (mêmes identifiants que le type SQL "option_kind")
export const KIND_ORDER = ["size", "sauce", "extra", "drink", "dessert"] as const;

export const KIND_INFO: Record<string, { label: string; plural: string; help: string }> = {
  size: {
    label: "Taille",
    plural: "Tailles",
    help: "Le client doit en choisir une. Si tu ajoutes une taille, elle devient obligatoire à la commande.",
  },
  sauce: { label: "Sauce", plural: "Sauces", help: "Le client en choisit une au maximum." },
  extra: { label: "Supplément", plural: "Suppléments", help: "Le client peut en cocher plusieurs." },
  drink: { label: "Boisson", plural: "Boissons", help: "Le client en choisit une au maximum." },
  dessert: { label: "Dessert", plural: "Desserts", help: "Le client en choisit un au maximum." },
};
