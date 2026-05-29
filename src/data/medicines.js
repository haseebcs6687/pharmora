export const medicines = [
  { id: 1, name: "Panadol", genericName: "Paracetamol", category: "Analgesic", symptoms: ["fever", "headache", "pain", "cold"], form: "Tablet", strength: "500mg" },
  { id: 2, name: "Brufen", genericName: "Ibuprofen", category: "NSAID", symptoms: ["pain", "inflammation", "fever"], form: "Tablet", strength: "400mg" },
  { id: 3, name: "Amoxil", genericName: "Amoxicillin", category: "Antibiotic", symptoms: ["infection", "throat", "ear"], form: "Capsule", strength: "500mg" },
  { id: 4, name: "Disprin", genericName: "Aspirin", category: "Analgesic", symptoms: ["headache", "pain", "heart"], form: "Tablet", strength: "300mg" },
  { id: 5, name: "Zyrtec", genericName: "Cetirizine", category: "Antihistamine", symptoms: ["allergy", "runny nose", "sneezing"], form: "Tablet", strength: "10mg" },
  { id: 6, name: "Nexium", genericName: "Esomeprazole", category: "Antacid", symptoms: ["acidity", "heartburn", "stomach"], form: "Capsule", strength: "20mg" },
  { id: 7, name: "Glucophage", genericName: "Metformin", category: "Antidiabetic", symptoms: ["diabetes", "blood sugar"], form: "Tablet", strength: "500mg" },
  { id: 8, name: "Amlodipine", genericName: "Amlodipine", category: "Antihypertensive", symptoms: ["blood pressure", "hypertension"], form: "Tablet", strength: "5mg" },
  { id: 9, name: "Zithromax", genericName: "Azithromycin", category: "Antibiotic", symptoms: ["chest infection", "pneumonia", "sinusitis"], form: "Tablet", strength: "500mg" },
  { id: 10, name: "Ventolin", genericName: "Salbutamol", category: "Bronchodilator", symptoms: ["asthma", "breathlessness", "wheeze"], form: "Inhaler", strength: "100mcg" },
  { id: 11, name: "Flagyl", genericName: "Metronidazole", category: "Antibiotic", symptoms: ["stomach infection", "diarrhoea"], form: "Tablet", strength: "400mg" },
  { id: 12, name: "Norflox", genericName: "Norfloxacin", category: "Antibiotic", symptoms: ["urinary infection", "UTI"], form: "Tablet", strength: "400mg" },
  { id: 13, name: "Lasix", genericName: "Furosemide", category: "Diuretic", symptoms: ["swelling", "edema", "kidney"], form: "Tablet", strength: "40mg" },
  { id: 14, name: "Crestor", genericName: "Rosuvastatin", category: "Statin", symptoms: ["cholesterol", "heart"], form: "Tablet", strength: "10mg" },
  { id: 15, name: "Vitamin C", genericName: "Ascorbic Acid", category: "Supplement", symptoms: ["immunity", "cold", "flu"], form: "Tablet", strength: "500mg" },
  { id: 16, name: "ORS", genericName: "Oral Rehydration Salts", category: "Supplement", symptoms: ["dehydration", "diarrhoea", "vomiting"], form: "Sachet", strength: "21.8g" },
  { id: 17, name: "Calpol", genericName: "Paracetamol Syrup", category: "Analgesic", symptoms: ["fever", "pain", "children"], form: "Syrup", strength: "120mg/5ml" },
  { id: 18, name: "Risek", genericName: "Omeprazole", category: "Antacid", symptoms: ["acidity", "ulcer", "stomach"], form: "Capsule", strength: "20mg" },
  { id: 19, name: "Augmentin", genericName: "Co-Amoxiclav", category: "Antibiotic", symptoms: ["infection", "pneumonia", "sinusitis"], form: "Tablet", strength: "625mg" },
  { id: 20, name: "Clarinase", genericName: "Loratadine + Pseudoephedrine", category: "Antihistamine", symptoms: ["allergy", "blocked nose", "hay fever"], form: "Tablet", strength: "5mg/120mg" },
];

export const categories = [...new Set(medicines.map(m => m.category))];
