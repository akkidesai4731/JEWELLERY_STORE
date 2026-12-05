export const categories = [
  "Necklaces",
  "Earrings",
  "Rings",
  "Bracelets",
  "Bangles",
  "Mangalsutra",
];

export const categoryFields = {
  Necklaces: [
    {
      name: "necklaceType",
      label: "Necklace Type",
      placeholder: "Bridal, Choker, Pendant",
    },
    { name: "length", label: "Necklace Length", placeholder: "18 inches" },
    {
      name: "stoneType",
      label: "Stone Type",
      placeholder: "Ruby, Emerald, Diamond",
    },
    {
      name: "closure",
      label: "Closure Type",
      placeholder: "Hook, Lobster clasp",
    },
  ],

  Earrings: [
    {
      name: "earringType",
      label: "Earring Type",
      placeholder: "Jhumka, Stud, Hoop",
    },
    {
      name: "closure",
      label: "Closure Type",
      placeholder: "Push back, Screw back",
    },
    {
      name: "stoneType",
      label: "Stone Type",
      placeholder: "Ruby, Pearl, Diamond",
    },
    { name: "pairWeight", label: "Pair Weight", placeholder: "8.5 grams" },
  ],

  Rings: [
    {
      name: "ringStyle",
      label: "Ring Style",
      placeholder: "Solitaire, Floral, Band",
    },
    { name: "ringSize", label: "Ring Size", placeholder: "14" },
    { name: "stoneType", label: "Stone Type", placeholder: "Diamond, Ruby" },
    { name: "setting", label: "Stone Setting", placeholder: "Prong, Bezel" },
  ],

  Bracelets: [
    {
      name: "braceletLength",
      label: "Bracelet Length",
      placeholder: "7 inches",
    },
    { name: "claspType", label: "Clasp Type", placeholder: "Lobster clasp" },
    { name: "stoneType", label: "Stone Type", placeholder: "Diamond, Ruby" },
  ],

  Bangles: [
    { name: "bangleSize", label: "Bangle Size", placeholder: "2-4" },
    {
      name: "innerDiameter",
      label: "Inner Diameter",
      placeholder: "2.4 inches",
    },
    {
      name: "designType",
      label: "Design Type",
      placeholder: "Traditional, Designer",
    },
  ],

  Mangalsutra: [
    { name: "chainLength", label: "Chain Length", placeholder: "20 inches" },
    {
      name: "pendantStyle",
      label: "Pendant Style",
      placeholder: "Traditional, Modern",
    },
    { name: "beadType", label: "Bead Type", placeholder: "Black beads" },
    { name: "claspType", label: "Clasp Type", placeholder: "Hook" },
  ],
};
