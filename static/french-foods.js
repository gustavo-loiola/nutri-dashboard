// Base de alimentos franceses/europeus (baseada na tabela CIQUAL - ANSES).
// Valores nutricionais por 100 g de alimento.
// Campos iguais a TACO_FOODS para consumo uniforme.

const FRENCH_FOODS = [
  // Boulangerie / Pains
  { id: "fr_baguette_tradition", name: "Baguette tradition", category: "Boulangerie (FR)", kcal: 270, protein: 9.0, carb: 55.0, fat: 1.0, fiber: 3.0, sodium: 580, iron: 1.5, potassium: 130, magnesium: 25, calcium: 25 },
  { id: "fr_pain_complet", name: "Pain complet", category: "Boulangerie (FR)", kcal: 250, protein: 9.0, carb: 49.0, fat: 1.5, fiber: 6.0, sodium: 504, iron: 2.5, potassium: 220, magnesium: 80, zinc: 2.0, calcium: 50 },
  { id: "fr_pain_seigle", name: "Pain de seigle", category: "Boulangerie (FR)", kcal: 240, protein: 8.0, carb: 48.0, fat: 1.4, fiber: 6.5, sodium: 540, iron: 2.5, potassium: 250, magnesium: 60, zinc: 1.5, calcium: 50 },
  { id: "fr_pain_cereales", name: "Pain aux céréales", category: "Boulangerie (FR)", kcal: 263, protein: 9.5, carb: 47.0, fat: 4.0, fiber: 6.5, sodium: 530, iron: 2.8, potassium: 200, magnesium: 70, zinc: 1.8, calcium: 45 },
  { id: "fr_croissant", name: "Croissant au beurre", category: "Boulangerie (FR)", kcal: 406, protein: 8.2, carb: 45.8, fat: 21.0, fiber: 2.6, sodium: 460, iron: 1.7, potassium: 95, calcium: 40 },
  { id: "fr_pain_chocolat", name: "Pain au chocolat", category: "Boulangerie (FR)", kcal: 414, protein: 7.5, carb: 47.0, fat: 22.0, fiber: 2.5, sodium: 410, iron: 1.5, potassium: 130, calcium: 35 },
  { id: "fr_brioche", name: "Brioche", category: "Boulangerie (FR)", kcal: 366, protein: 8.7, carb: 49.0, fat: 14.7, fiber: 2.5, sodium: 380, iron: 1.0, potassium: 130, calcium: 40 },
  { id: "fr_biscotte", name: "Biscotte", category: "Boulangerie (FR)", kcal: 405, protein: 12.0, carb: 75.0, fat: 6.5, fiber: 4.5, sodium: 760, iron: 2.5, potassium: 190, magnesium: 40, calcium: 30 },

  // Fromages
  { id: "fr_camembert", name: "Camembert", category: "Fromages (FR)", kcal: 299, protein: 19.8, carb: 0.5, fat: 24.3, fiber: 0, sodium: 850, calcium: 605, vitA: 285, vitB12: 1.5, zinc: 2.7 },
  { id: "fr_brie", name: "Brie", category: "Fromages (FR)", kcal: 334, protein: 20.7, carb: 0.5, fat: 27.7, fiber: 0, sodium: 712, calcium: 540, vitA: 173, vitB12: 1.6, zinc: 2.4 },
  { id: "fr_comte", name: "Comté", category: "Fromages (FR)", kcal: 410, protein: 27.0, carb: 1.4, fat: 33.0, fiber: 0, sodium: 660, calcium: 880, vitB12: 1.5, zinc: 3.8, potassium: 80 },
  { id: "fr_roquefort", name: "Roquefort", category: "Fromages (FR)", kcal: 369, protein: 19.5, carb: 0.7, fat: 32.1, fiber: 0, sodium: 1670, calcium: 645, vitB12: 1.5, zinc: 3.0 },
  { id: "fr_emmental", name: "Emmental", category: "Fromages (FR)", kcal: 380, protein: 28.0, carb: 0.5, fat: 29.5, fiber: 0, sodium: 320, calcium: 1080, vitB12: 2.2, zinc: 4.4, potassium: 75 },
  { id: "fr_chevre_frais", name: "Chèvre frais", category: "Fromages (FR)", kcal: 206, protein: 12.5, carb: 1.3, fat: 16.8, fiber: 0, sodium: 220, calcium: 95, vitB12: 0.5 },
  { id: "fr_reblochon", name: "Reblochon", category: "Fromages (FR)", kcal: 327, protein: 21.0, carb: 0.5, fat: 27.0, fiber: 0, sodium: 720, calcium: 540, vitB12: 1.2, zinc: 2.8 },
  { id: "fr_feta", name: "Feta", category: "Fromages (FR)", kcal: 264, protein: 14.2, carb: 4.1, fat: 21.3, fiber: 0, sodium: 1116, calcium: 493, vitB12: 1.7, zinc: 2.9 },
  { id: "fr_mozzarella", name: "Mozzarella", category: "Fromages (FR)", kcal: 281, protein: 18.0, carb: 1.0, fat: 23.0, fiber: 0, sodium: 380, calcium: 575, vitB12: 2.3, zinc: 2.9 },

  // Laitages
  { id: "fr_yaourt_nature", name: "Yaourt nature", category: "Laitages (FR)", kcal: 51, protein: 4.1, carb: 5.0, fat: 1.5, fiber: 0, sodium: 47, densityGperMl: 1.03, calcium: 140, potassium: 175, vitB12: 0.4 },
  { id: "fr_yaourt_nature_0", name: "Yaourt nature 0%", category: "Laitages (FR)", kcal: 41, protein: 4.3, carb: 6.0, fat: 0.1, fiber: 0, sodium: 52, densityGperMl: 1.03, calcium: 145, potassium: 180, vitB12: 0.4 },
  { id: "fr_yaourt_grec", name: "Yaourt grec nature", category: "Laitages (FR)", kcal: 132, protein: 5.7, carb: 4.0, fat: 10.0, fiber: 0, sodium: 36, densityGperMl: 1.05, calcium: 100, potassium: 141, vitB12: 0.5 },
  { id: "fr_fromage_blanc_0", name: "Fromage blanc 0%", category: "Laitages (FR)", kcal: 47, protein: 8.0, carb: 4.0, fat: 0.1, fiber: 0, sodium: 45, densityGperMl: 1.03, calcium: 105, vitB12: 0.5 },
  { id: "fr_fromage_blanc_20", name: "Fromage blanc 20%", category: "Laitages (FR)", kcal: 80, protein: 7.5, carb: 4.0, fat: 3.5, fiber: 0, sodium: 45, densityGperMl: 1.03, calcium: 100, vitB12: 0.4 },
  { id: "fr_petit_suisse_0", name: "Petit suisse 0%", category: "Laitages (FR)", kcal: 53, protein: 10.0, carb: 3.0, fat: 0.2, fiber: 0, sodium: 50, densityGperMl: 1.03, calcium: 110, vitB12: 0.5 },
  { id: "fr_skyr", name: "Skyr nature", category: "Laitages (FR)", kcal: 60, protein: 11.0, carb: 4.0, fat: 0.2, fiber: 0, sodium: 45, densityGperMl: 1.04, calcium: 150, potassium: 170, vitB12: 1.0 },
  { id: "fr_creme_fraiche_30", name: "Crème fraîche épaisse 30%", category: "Laitages (FR)", kcal: 295, protein: 2.5, carb: 3.0, fat: 30.0, fiber: 0, sodium: 30, densityGperMl: 0.98, calcium: 65, vitA: 230, vitD: 0.3 },
  { id: "fr_creme_fraiche_15", name: "Crème fraîche légère 15%", category: "Laitages (FR)", kcal: 162, protein: 3.0, carb: 4.0, fat: 15.0, fiber: 0, sodium: 30, densityGperMl: 1.0, calcium: 90, vitA: 130, vitD: 0.2 },
  { id: "fr_beurre_doux", name: "Beurre doux", category: "Laitages (FR)", kcal: 749, protein: 0.7, carb: 0.6, fat: 82.5, fiber: 0, sodium: 11, calcium: 15, vitA: 670, vitD: 1.4 },
  { id: "fr_beurre_demi_sel", name: "Beurre demi-sel", category: "Laitages (FR)", kcal: 743, protein: 0.7, carb: 0.6, fat: 82.0, fiber: 0, sodium: 1056, calcium: 15, vitA: 670, vitD: 1.4 },
  { id: "fr_lait_demi_ecreme", name: "Lait demi-écrémé", category: "Laitages (FR)", kcal: 46, protein: 3.2, carb: 4.8, fat: 1.6, fiber: 0, sodium: 44, densityGperMl: 1.03, calcium: 113, magnesium: 11, potassium: 154, vitB12: 0.4, vitD: 0.5 },
  { id: "fr_lait_entier", name: "Lait entier", category: "Laitages (FR)", kcal: 64, protein: 3.2, carb: 4.7, fat: 3.5, fiber: 0, sodium: 44, densityGperMl: 1.03, calcium: 113, magnesium: 11, potassium: 152, vitB12: 0.5, vitD: 0.05 },
  { id: "fr_lait_ecreme", name: "Lait écrémé", category: "Laitages (FR)", kcal: 33, protein: 3.3, carb: 4.9, fat: 0.1, fiber: 0, sodium: 44, densityGperMl: 1.035, calcium: 120, magnesium: 11, potassium: 156, vitB12: 0.4, vitD: 0.5 },

  // Charcuterie
  { id: "fr_jambon_paris", name: "Jambon de Paris", category: "Charcuterie (FR)", kcal: 110, protein: 19.0, carb: 0.5, fat: 3.5, fiber: 0, sodium: 940, iron: 1.2, zinc: 2.0, vitB12: 0.6, potassium: 270 },
  { id: "fr_jambon_cru", name: "Jambon cru", category: "Charcuterie (FR)", kcal: 248, protein: 25.0, carb: 0.5, fat: 16.0, fiber: 0, sodium: 1900, iron: 2.5, zinc: 3.0, vitB12: 1.5, potassium: 420 },
  { id: "fr_saucisson_sec", name: "Saucisson sec", category: "Charcuterie (FR)", kcal: 412, protein: 24.0, carb: 1.0, fat: 35.0, fiber: 0, sodium: 1600, iron: 1.5, zinc: 2.8, vitB12: 0.9 },
  { id: "fr_chorizo", name: "Chorizo", category: "Charcuterie (FR)", kcal: 376, protein: 22.0, carb: 1.5, fat: 31.0, fiber: 0, sodium: 1900, iron: 1.7, zinc: 3.0, vitB12: 0.8 },
  { id: "fr_rillettes", name: "Rillettes de porc", category: "Charcuterie (FR)", kcal: 425, protein: 16.0, carb: 0.5, fat: 40.0, fiber: 0, sodium: 1050, iron: 1.0, zinc: 1.5, vitB12: 0.5 },
  { id: "fr_pate_campagne", name: "Pâté de campagne", category: "Charcuterie (FR)", kcal: 295, protein: 14.0, carb: 1.5, fat: 26.0, fiber: 0, sodium: 850, iron: 5.0, zinc: 2.0, vitB12: 4.0, vitA: 4500 },
  { id: "fr_boudin_noir", name: "Boudin noir", category: "Charcuterie (FR)", kcal: 379, protein: 13.0, carb: 5.0, fat: 35.0, fiber: 0, sodium: 700, iron: 22.0, zinc: 2.5, vitB12: 5.0, potassium: 120 },
  { id: "fr_andouillette", name: "Andouillette", category: "Charcuterie (FR)", kcal: 230, protein: 18.0, carb: 1.0, fat: 17.5, fiber: 0, sodium: 1100, iron: 1.5, zinc: 2.0, vitB12: 1.0 },
  { id: "fr_foie_gras", name: "Foie gras", category: "Charcuterie (FR)", kcal: 462, protein: 7.0, carb: 4.0, fat: 47.0, fiber: 0, sodium: 700, iron: 6.5, zinc: 2.6, vitB12: 9.4, vitA: 8800 },

  // Viandes / Poissons
  { id: "fr_steak_hache_5", name: "Steak haché 5% MG", category: "Viandes (FR)", kcal: 137, protein: 21.0, carb: 0, fat: 5.0, fiber: 0, sodium: 65, iron: 2.5, zinc: 4.5, potassium: 350, vitB12: 2.0 },
  { id: "fr_steak_hache_15", name: "Steak haché 15% MG", category: "Viandes (FR)", kcal: 215, protein: 19.0, carb: 0, fat: 15.0, fiber: 0, sodium: 65, iron: 2.3, zinc: 4.0, potassium: 320, vitB12: 1.9 },
  { id: "fr_magret_canard", name: "Magret de canard cuit", category: "Viandes (FR)", kcal: 273, protein: 23.0, carb: 0, fat: 20.0, fiber: 0, sodium: 75, iron: 2.0, zinc: 2.5, vitB12: 1.5, potassium: 280 },
  { id: "fr_poulet_roti", name: "Poulet rôti (chair)", category: "Viandes (FR)", kcal: 165, protein: 26.0, carb: 0, fat: 7.0, fiber: 0, sodium: 80, iron: 0.7, zinc: 1.2, vitB12: 0.4, potassium: 300 },
  { id: "fr_saumon_fume", name: "Saumon fumé", category: "Poissons (FR)", kcal: 198, protein: 22.0, carb: 0, fat: 12.5, fiber: 0, sodium: 1500, iron: 0.5, zinc: 0.4, potassium: 200, vitD: 10.0, vitB12: 3.0 },
  { id: "fr_maquereau_vin", name: "Maquereau au vin blanc (boîte)", category: "Poissons (FR)", kcal: 220, protein: 21.0, carb: 1.0, fat: 14.5, fiber: 0, sodium: 540, iron: 1.2, zinc: 0.7, vitD: 10.0, vitB12: 8.0 },
  { id: "fr_sardines_huile", name: "Sardines à l'huile", category: "Poissons (FR)", kcal: 230, protein: 24.0, carb: 0, fat: 14.5, fiber: 0, sodium: 490, calcium: 350, iron: 2.5, zinc: 1.5, vitD: 5.0, vitB12: 8.0 },
  { id: "fr_thon_naturel", name: "Thon au naturel (boîte)", category: "Poissons (FR)", kcal: 116, protein: 26.0, carb: 0, fat: 1.0, fiber: 0, sodium: 290, iron: 1.3, zinc: 0.5, vitD: 2.0, vitB12: 3.0 },
  { id: "fr_cabillaud_cuit", name: "Cabillaud cuit", category: "Poissons (FR)", kcal: 87, protein: 19.0, carb: 0, fat: 0.8, fiber: 0, sodium: 90, vitB12: 1.0, vitD: 1.0, potassium: 340 },

  // Fruits
  { id: "fr_pomme_granny", name: "Pomme Granny Smith", category: "Fruits (FR)", kcal: 47, protein: 0.4, carb: 11.0, fat: 0.2, fiber: 2.4, sodium: 1, potassium: 110, vitC: 5.0 },
  { id: "fr_pomme_pinklady", name: "Pomme Pink Lady", category: "Fruits (FR)", kcal: 52, protein: 0.3, carb: 12.6, fat: 0.2, fiber: 2.5, sodium: 1, potassium: 119, vitC: 6.0 },
  { id: "fr_poire_conference", name: "Poire conférence", category: "Fruits (FR)", kcal: 48, protein: 0.4, carb: 10.0, fat: 0.2, fiber: 3.0, sodium: 1, potassium: 110, vitC: 4.0 },
  { id: "fr_peche", name: "Pêche", category: "Fruits (FR)", kcal: 39, protein: 0.9, carb: 8.5, fat: 0.3, fiber: 1.5, sodium: 1, potassium: 200, vitC: 6.5 },
  { id: "fr_abricot", name: "Abricot", category: "Fruits (FR)", kcal: 44, protein: 1.0, carb: 9.1, fat: 0.4, fiber: 2.0, sodium: 1, potassium: 240, vitA: 96, vitC: 7.0 },
  { id: "fr_cerise", name: "Cerise", category: "Fruits (FR)", kcal: 58, protein: 1.0, carb: 13.0, fat: 0.3, fiber: 1.5, sodium: 1, potassium: 220, vitC: 7.0 },
  { id: "fr_framboise", name: "Framboise", category: "Fruits (FR)", kcal: 38, protein: 1.2, carb: 5.0, fat: 0.7, fiber: 6.7, sodium: 1, potassium: 167, vitC: 26.0, magnesium: 22 },
  { id: "fr_myrtille", name: "Myrtille", category: "Fruits (FR)", kcal: 51, protein: 0.7, carb: 9.7, fat: 0.4, fiber: 3.0, sodium: 1, potassium: 77, vitC: 9.7 },
  { id: "fr_mure", name: "Mûre", category: "Fruits (FR)", kcal: 36, protein: 1.4, carb: 5.1, fat: 0.5, fiber: 5.3, sodium: 1, potassium: 162, vitC: 21.0, calcium: 29 },
  { id: "fr_chataigne_cuite", name: "Châtaigne cuite", category: "Fruits (FR)", kcal: 196, protein: 2.6, carb: 41.0, fat: 1.5, fiber: 4.7, sodium: 5, potassium: 700, magnesium: 33, vitC: 27.0 },
  { id: "fr_clementine", name: "Clémentine", category: "Fruits (FR)", kcal: 49, protein: 0.9, carb: 10.5, fat: 0.2, fiber: 1.7, sodium: 1, calcium: 30, potassium: 177, vitC: 49.0 },
  { id: "fr_figue", name: "Figue fraîche", category: "Fruits (FR)", kcal: 64, protein: 0.8, carb: 13.6, fat: 0.3, fiber: 2.7, sodium: 1, potassium: 232, vitC: 2.0, calcium: 35 },
  { id: "fr_prune", name: "Prune", category: "Fruits (FR)", kcal: 46, protein: 0.7, carb: 10.0, fat: 0.3, fiber: 1.5, sodium: 0, potassium: 157, vitC: 4.0 },

  // Légumes
  { id: "fr_endive", name: "Endive crue", category: "Légumes (FR)", kcal: 17, protein: 1.0, carb: 3.0, fat: 0.2, fiber: 2.1, sodium: 7, potassium: 200, vitC: 5.0, calcium: 35 },
  { id: "fr_mache", name: "Mâche crue", category: "Légumes (FR)", kcal: 18, protein: 1.9, carb: 1.4, fat: 0.4, fiber: 2.0, sodium: 4, calcium: 35, iron: 2.0, potassium: 459, vitA: 700, vitC: 38.0, magnesium: 13 },
  { id: "fr_frisee", name: "Frisée", category: "Légumes (FR)", kcal: 17, protein: 1.2, carb: 2.2, fat: 0.2, fiber: 2.5, sodium: 28, potassium: 410, vitC: 5.0, calcium: 52 },
  { id: "fr_roquette", name: "Roquette", category: "Légumes (FR)", kcal: 25, protein: 2.6, carb: 2.0, fat: 0.7, fiber: 1.6, sodium: 27, calcium: 117, iron: 1.5, potassium: 369, vitA: 119, vitC: 15.0 },
  { id: "fr_poireau_cuit", name: "Poireau cuit", category: "Légumes (FR)", kcal: 30, protein: 1.8, carb: 5.0, fat: 0.3, fiber: 2.5, sodium: 10, calcium: 35, potassium: 110, vitC: 12.0 },
  { id: "fr_blette_cuite", name: "Blette cuite", category: "Légumes (FR)", kcal: 23, protein: 1.8, carb: 3.0, fat: 0.2, fiber: 2.1, sodium: 215, calcium: 51, iron: 1.5, potassium: 379, vitC: 18.0, magnesium: 81, vitA: 300 },
  { id: "fr_topinambour", name: "Topinambour cuit", category: "Légumes (FR)", kcal: 73, protein: 2.0, carb: 15.0, fat: 0.1, fiber: 4.5, sodium: 4, iron: 3.4, potassium: 478, magnesium: 17, vitC: 4.0 },
  { id: "fr_champignon_paris", name: "Champignon de Paris cru", category: "Légumes (FR)", kcal: 22, protein: 3.0, carb: 1.4, fat: 0.3, fiber: 1.5, sodium: 5, potassium: 318, magnesium: 12, vitB12: 0.04, vitD: 0.2 },
  { id: "fr_cornichon", name: "Cornichon au vinaigre", category: "Légumes (FR)", kcal: 12, protein: 0.7, carb: 1.6, fat: 0.1, fiber: 1.2, sodium: 1200, potassium: 88, vitC: 2.0 },
  { id: "fr_haricot_vert", name: "Haricot vert cuit", category: "Légumes (FR)", kcal: 31, protein: 1.8, carb: 4.0, fat: 0.4, fiber: 3.0, sodium: 2, calcium: 50, potassium: 209, vitC: 12.0, magnesium: 25, vitA: 35 },
  { id: "fr_courgette_cuite", name: "Courgette cuite", category: "Légumes (FR)", kcal: 15, protein: 0.6, carb: 3.0, fat: 0.2, fiber: 1.6, sodium: 3, potassium: 200, vitC: 4.0, magnesium: 16 },
  { id: "fr_aubergine_cuite", name: "Aubergine cuite", category: "Légumes (FR)", kcal: 31, protein: 0.8, carb: 6.6, fat: 0.2, fiber: 2.5, sodium: 1, potassium: 230, vitC: 1.5, magnesium: 14 },

  // Féculents
  { id: "fr_lentilles_puy", name: "Lentilles vertes du Puy cuites", category: "Féculents (FR)", kcal: 116, protein: 9.0, carb: 17.0, fat: 0.4, fiber: 8.0, sodium: 2, iron: 3.5, magnesium: 36, potassium: 369, zinc: 1.3 },
  { id: "fr_haricots_blancs", name: "Haricots blancs cuits", category: "Féculents (FR)", kcal: 121, protein: 8.7, carb: 18.5, fat: 0.5, fiber: 6.3, sodium: 2, iron: 2.5, magnesium: 50, potassium: 405, calcium: 60 },
  { id: "fr_pois_casses", name: "Pois cassés cuits", category: "Féculents (FR)", kcal: 116, protein: 8.3, carb: 20.5, fat: 0.4, fiber: 8.3, sodium: 2, iron: 1.3, magnesium: 36, potassium: 360 },
  { id: "fr_quinoa_cuit", name: "Quinoa cuit", category: "Féculents (FR)", kcal: 120, protein: 4.4, carb: 21.3, fat: 1.9, fiber: 2.8, sodium: 7, iron: 1.5, magnesium: 64, potassium: 172, zinc: 1.1 },
  { id: "fr_pates_blanches", name: "Pâtes blanches cuites", category: "Féculents (FR)", kcal: 158, protein: 5.5, carb: 30.7, fat: 0.9, fiber: 2.0, sodium: 1, iron: 0.6, magnesium: 15, potassium: 40 },
  { id: "fr_pates_completes", name: "Pâtes complètes cuites", category: "Féculents (FR)", kcal: 144, protein: 5.8, carb: 28.0, fat: 1.0, fiber: 4.5, sodium: 1, iron: 1.5, magnesium: 50, potassium: 75 },
  { id: "fr_riz_basmati", name: "Riz basmati cuit", category: "Féculents (FR)", kcal: 121, protein: 2.8, carb: 25.6, fat: 0.5, fiber: 0.5, sodium: 1, magnesium: 12, potassium: 30 },
  { id: "fr_boulgour_cuit", name: "Boulgour cuit", category: "Féculents (FR)", kcal: 83, protein: 3.1, carb: 18.6, fat: 0.2, fiber: 4.5, sodium: 5, iron: 1.0, magnesium: 30, potassium: 80 },
  { id: "fr_semoule_cuite", name: "Semoule de blé cuite", category: "Féculents (FR)", kcal: 112, protein: 3.5, carb: 23.0, fat: 0.5, fiber: 1.5, sodium: 1, iron: 0.6, magnesium: 15, potassium: 40 },
  { id: "fr_pdt_vapeur", name: "Pomme de terre vapeur", category: "Féculents (FR)", kcal: 80, protein: 2.0, carb: 17.0, fat: 0.1, fiber: 1.5, sodium: 6 },

  // Plats français
  { id: "fr_quiche_lorraine", name: "Quiche lorraine", category: "Plats (FR)", kcal: 290, protein: 9.0, carb: 21.0, fat: 19.0, fiber: 1.0, sodium: 480 },
  { id: "fr_ratatouille", name: "Ratatouille", category: "Plats (FR)", kcal: 78, protein: 1.5, carb: 7.0, fat: 5.0, fiber: 2.4, sodium: 280 },
  { id: "fr_cassoulet", name: "Cassoulet (conserve)", category: "Plats (FR)", kcal: 130, protein: 9.0, carb: 12.0, fat: 5.0, fiber: 4.0, sodium: 460 },
  { id: "fr_tartiflette", name: "Tartiflette", category: "Plats (FR)", kcal: 165, protein: 7.0, carb: 12.0, fat: 10.0, fiber: 1.0, sodium: 380 },
  { id: "fr_couscous", name: "Couscous semoule + légumes", category: "Plats (FR)", kcal: 130, protein: 4.5, carb: 22.0, fat: 2.5, fiber: 2.0, sodium: 220 },
  { id: "fr_hachis_parmentier", name: "Hachis parmentier", category: "Plats (FR)", kcal: 113, protein: 6.0, carb: 11.0, fat: 5.0, fiber: 1.5, sodium: 350 },
  { id: "fr_galette_sarrasin", name: "Galette de sarrasin nature", category: "Plats (FR)", kcal: 130, protein: 4.5, carb: 24.0, fat: 1.5, fiber: 2.5, sodium: 320 },
  { id: "fr_crepe_sucree", name: "Crêpe sucrée nature", category: "Plats (FR)", kcal: 200, protein: 6.0, carb: 30.0, fat: 7.0, fiber: 1.0, sodium: 250 },

  // Sucré / Snacks
  { id: "fr_madeleine", name: "Madeleine", category: "Sucré (FR)", kcal: 421, protein: 6.0, carb: 51.0, fat: 21.0, fiber: 1.0, sodium: 350 },
  { id: "fr_petit_beurre", name: "Petit Beurre (biscuit)", category: "Sucré (FR)", kcal: 432, protein: 7.0, carb: 76.0, fat: 11.0, fiber: 2.5, sodium: 410 },
  { id: "fr_speculoos", name: "Speculoos", category: "Sucré (FR)", kcal: 484, protein: 5.6, carb: 73.0, fat: 19.0, fiber: 2.0, sodium: 380 },
  { id: "fr_nutella", name: "Nutella", category: "Sucré (FR)", kcal: 539, protein: 6.3, carb: 57.5, fat: 30.9, fiber: 3.4, sodium: 41, calcium: 80, iron: 3.6, magnesium: 63, potassium: 350 },
  { id: "fr_confiture_fraise", name: "Confiture de fraise", category: "Sucré (FR)", kcal: 252, protein: 0.5, carb: 62.0, fat: 0.1, fiber: 1.5, sodium: 11 },
  { id: "fr_chocolat_noir_85", name: "Chocolat noir 85%", category: "Sucré (FR)", kcal: 600, protein: 12.5, carb: 19.0, fat: 50.0, fiber: 12.0, sodium: 20, iron: 12.0, magnesium: 228, potassium: 715, zinc: 3.3, calcium: 80 },
  { id: "fr_chocolat_noir_70", name: "Chocolat noir 70%", category: "Sucré (FR)", kcal: 550, protein: 8.0, carb: 38.0, fat: 38.0, fiber: 11.0, sodium: 23, iron: 11.0, magnesium: 228, potassium: 715, zinc: 3.3, calcium: 75 },

  // Boissons
  { id: "fr_espresso", name: "Café espresso sans sucre", category: "Boissons (FR)", kcal: 2, protein: 0.1, carb: 0.3, fat: 0, fiber: 0, sodium: 5, densityGperMl: 1.0, potassium: 120, magnesium: 8 },
  { id: "fr_eau_gazeuse", name: "Eau gazeuse (Perrier/San Pellegrino)", category: "Boissons (FR)", kcal: 0, protein: 0, carb: 0, fat: 0, fiber: 0, sodium: 30, densityGperMl: 1.0, calcium: 150, magnesium: 40, potassium: 2 },
  { id: "fr_biere_blonde", name: "Bière blonde 5%", category: "Boissons (FR)", kcal: 43, protein: 0.5, carb: 3.5, fat: 0, fiber: 0, sodium: 5, densityGperMl: 1.01, potassium: 36, magnesium: 6 },
  { id: "fr_vin_rouge", name: "Vin rouge", category: "Boissons (FR)", kcal: 85, protein: 0.1, carb: 2.6, fat: 0, fiber: 0, sodium: 4, densityGperMl: 0.99, potassium: 127, magnesium: 12 },
  { id: "fr_vin_blanc", name: "Vin blanc sec", category: "Boissons (FR)", kcal: 82, protein: 0.1, carb: 2.6, fat: 0, fiber: 0, sodium: 4, densityGperMl: 0.99, potassium: 61, magnesium: 10 },

  // Huiles / Condiments
  { id: "fr_huile_colza", name: "Huile de colza", category: "Huiles (FR)", kcal: 884, protein: 0, carb: 0, fat: 100.0, fiber: 0, sodium: 0, densityGperMl: 0.92 },
  { id: "fr_huile_tournesol", name: "Huile de tournesol", category: "Huiles (FR)", kcal: 884, protein: 0, carb: 0, fat: 100.0, fiber: 0, sodium: 0, densityGperMl: 0.92 },
  { id: "fr_moutarde_dijon", name: "Moutarde de Dijon", category: "Condiments (FR)", kcal: 81, protein: 4.4, carb: 5.0, fat: 4.5, fiber: 2.0, sodium: 2360 },
  { id: "fr_mayonnaise", name: "Mayonnaise", category: "Condiments (FR)", kcal: 690, protein: 1.5, carb: 1.6, fat: 75.0, fiber: 0, sodium: 600 },
  { id: "fr_olive_verte", name: "Olive verte", category: "Condiments (FR)", kcal: 145, protein: 1.0, carb: 4.0, fat: 14.0, fiber: 3.3, sodium: 1700 },
  { id: "fr_olive_noire", name: "Olive noire", category: "Condiments (FR)", kcal: 162, protein: 1.5, carb: 4.0, fat: 16.0, fiber: 3.5, sodium: 1500 },

  // Céréales petit-déj
  { id: "fr_muesli", name: "Muesli (mélange)", category: "Petit-déj (FR)", kcal: 367, protein: 10.0, carb: 60.0, fat: 7.0, fiber: 7.5, sodium: 30, iron: 4.0, magnesium: 100, potassium: 350, zinc: 2.5, calcium: 80 },
  { id: "fr_cornflakes", name: "Corn flakes", category: "Petit-déj (FR)", kcal: 378, protein: 7.5, carb: 84.0, fat: 0.9, fiber: 3.0, sodium: 700, iron: 8.0, magnesium: 15, potassium: 110, zinc: 2.0, calcium: 20 },
];
