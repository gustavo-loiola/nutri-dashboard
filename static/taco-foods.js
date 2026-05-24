// Base de alimentos baseada na Tabela TACO (USP/Unicamp).
// Valores nutricionais por 100g de alimento.
// Campos: kcal, protein (g), carb (g), fat (g), fiber (g), sodium (mg).
// Categoria usada apenas para agrupar na busca.

const TACO_FOODS = [
  // Cereais e derivados
  { id: "taco_arroz_branco_cozido", name: "Arroz branco cozido", category: "Cereais", kcal: 128, protein: 2.5, carb: 28.1, fat: 0.2, fiber: 1.6, sodium: 1, magnesium: 8, potassium: 16 },
  { id: "taco_arroz_integral_cozido", name: "Arroz integral cozido", category: "Cereais", kcal: 124, protein: 2.6, carb: 25.8, fat: 1.0, fiber: 2.7, sodium: 1, magnesium: 50, potassium: 75, zinc: 0.6 },
  { id: "taco_pao_frances", name: "Pão francês", category: "Cereais", kcal: 300, protein: 8.0, carb: 58.6, fat: 3.1, fiber: 6.5, sodium: 648, iron: 1.5, potassium: 130, magnesium: 22, calcium: 40 },
  { id: "taco_pao_forma_integral", name: "Pão de forma integral", category: "Cereais", kcal: 253, protein: 9.4, carb: 49.0, fat: 3.7, fiber: 6.9, sodium: 506, iron: 2.0, potassium: 160, magnesium: 50, zinc: 1.0, calcium: 80 },
  { id: "taco_macarrao_cozido", name: "Macarrão cozido", category: "Cereais", kcal: 111, protein: 3.4, carb: 23.5, fat: 0.4, fiber: 1.6, sodium: 1, iron: 0.5, potassium: 24, magnesium: 12 },
  { id: "taco_aveia_flocos", name: "Aveia em flocos crua", category: "Cereais", kcal: 394, protein: 13.9, carb: 66.6, fat: 8.5, fiber: 9.1, sodium: 5, iron: 4.4, magnesium: 119, potassium: 336, zinc: 2.6, calcium: 48 },
  { id: "taco_tapioca", name: "Tapioca", category: "Cereais", kcal: 351, protein: 0.5, carb: 88.7, fat: 0.2, fiber: 0.7, sodium: 1 },
  { id: "taco_cuscuz_milho", name: "Cuscuz de milho cozido", category: "Cereais", kcal: 113, protein: 2.2, carb: 25.0, fat: 0.4, fiber: 4.0, sodium: 28, iron: 1.0, magnesium: 15, potassium: 40 },
  { id: "taco_granola", name: "Granola tradicional", category: "Cereais", kcal: 471, protein: 12.0, carb: 65.0, fat: 19.0, fiber: 8.0, sodium: 19, iron: 3.0, magnesium: 80, potassium: 250, zinc: 2.0, calcium: 50 },
  { id: "taco_farinha_aveia", name: "Farinha de aveia", category: "Cereais", kcal: 397, protein: 14.0, carb: 67.0, fat: 7.5, fiber: 10.0, sodium: 5, iron: 4.5, magnesium: 140, potassium: 350, zinc: 3.0, calcium: 52 },
  { id: "taco_biscoito_agua_sal", name: "Biscoito água e sal", category: "Cereais", kcal: 432, protein: 10.0, carb: 70.0, fat: 12.7, fiber: 2.4, sodium: 1050 },
  { id: "taco_milho_verde_cozido", name: "Milho verde cozido", category: "Cereais", kcal: 98, protein: 3.3, carb: 21.2, fat: 0.6, fiber: 3.9, sodium: 1, iron: 0.5, magnesium: 26, potassium: 180, vitC: 6.0 },

  // Leguminosas
  { id: "taco_feijao_carioca", name: "Feijão carioca cozido", category: "Leguminosas", kcal: 76, protein: 4.8, carb: 13.6, fat: 0.5, fiber: 8.5, sodium: 2, iron: 1.5, magnesium: 38, potassium: 256, zinc: 0.8, calcium: 27 },
  { id: "taco_feijao_preto", name: "Feijão preto cozido", category: "Leguminosas", kcal: 77, protein: 4.5, carb: 14.0, fat: 0.5, fiber: 8.4, sodium: 2, iron: 1.5, magnesium: 40, potassium: 256, zinc: 1.0, calcium: 29 },
  { id: "taco_lentilha_cozida", name: "Lentilha cozida", category: "Leguminosas", kcal: 93, protein: 6.3, carb: 16.3, fat: 0.5, fiber: 7.9, sodium: 2, iron: 1.5, magnesium: 22, potassium: 220, zinc: 1.0 },
  { id: "taco_grao_bico_cozido", name: "Grão-de-bico cozido", category: "Leguminosas", kcal: 121, protein: 8.4, carb: 17.8, fat: 2.1, fiber: 7.6, sodium: 4, iron: 2.0, magnesium: 35, potassium: 240, zinc: 1.5, calcium: 45 },
  { id: "taco_ervilha_cozida", name: "Ervilha cozida", category: "Leguminosas", kcal: 63, protein: 5.3, carb: 8.6, fat: 0.4, fiber: 7.5, sodium: 1, iron: 1.2, magnesium: 25, potassium: 220 },
  { id: "taco_soja_cozida", name: "Soja cozida", category: "Leguminosas", kcal: 173, protein: 16.7, carb: 9.9, fat: 9.0, fiber: 6.0, sodium: 2, calcium: 75, iron: 5.1, magnesium: 60, potassium: 510, zinc: 1.5 },

  // Carnes
  { id: "taco_frango_peito_grelhado", name: "Frango peito grelhado (sem pele)", category: "Carnes", kcal: 159, protein: 32.0, carb: 0, fat: 2.5, fiber: 0, sodium: 65, iron: 0.5, zinc: 1.0, potassium: 340, magnesium: 32, vitB12: 0.4 },
  { id: "taco_frango_coxa_cozida", name: "Frango coxa cozida (sem pele)", category: "Carnes", kcal: 167, protein: 25.0, carb: 0, fat: 7.0, fiber: 0, sodium: 75, iron: 1.0, zinc: 2.5, potassium: 250, vitB12: 0.4 },
  { id: "taco_patinho_grelhado", name: "Carne bovina patinho grelhado", category: "Carnes", kcal: 219, protein: 35.9, carb: 0, fat: 7.3, fiber: 0, sodium: 50, iron: 3.5, zinc: 7.0, potassium: 380, magnesium: 24, vitB12: 2.6 },
  { id: "taco_carne_moida_cozida", name: "Carne moída cozida", category: "Carnes", kcal: 212, protein: 26.7, carb: 0, fat: 11.0, fiber: 0, sodium: 52, iron: 3.1, zinc: 5.0, potassium: 310, vitB12: 2.3 },
  { id: "taco_alcatra_grelhada", name: "Alcatra grelhada", category: "Carnes", kcal: 217, protein: 31.9, carb: 0, fat: 8.8, fiber: 0, sodium: 48, iron: 3.0, zinc: 5.5, potassium: 340, vitB12: 2.2 },
  { id: "taco_picanha_grelhada", name: "Picanha grelhada", category: "Carnes", kcal: 289, protein: 26.7, carb: 0, fat: 19.7, fiber: 0, sodium: 50, iron: 2.6, zinc: 5.0, potassium: 320, vitB12: 2.0 },
  { id: "taco_file_mignon_grelhado", name: "Filé mignon grelhado", category: "Carnes", kcal: 220, protein: 32.8, carb: 0, fat: 8.8, fiber: 0, sodium: 49, iron: 3.2, zinc: 6.5, potassium: 370, vitB12: 2.2 },
  { id: "taco_lombo_suino_assado", name: "Lombo suíno assado", category: "Carnes", kcal: 211, protein: 35.7, carb: 0, fat: 6.7, fiber: 0, sodium: 60, iron: 1.0, zinc: 3.0, potassium: 360, vitB12: 1.0 },
  { id: "taco_bacon", name: "Bacon", category: "Carnes", kcal: 541, protein: 27.0, carb: 0.7, fat: 47.6, fiber: 0, sodium: 1369, iron: 1.4, zinc: 2.0, potassium: 565, vitB12: 1.0 },
  { id: "taco_linguica_calabresa", name: "Linguiça calabresa", category: "Carnes", kcal: 309, protein: 18.3, carb: 1.0, fat: 25.3, fiber: 0, sodium: 1568, iron: 1.5, zinc: 2.5, vitB12: 1.0 },
  { id: "taco_presunto_cozido", name: "Presunto cozido", category: "Carnes", kcal: 92, protein: 14.0, carb: 1.0, fat: 3.5, fiber: 0, sodium: 1090, iron: 0.9, zinc: 1.6, vitB12: 0.5, potassium: 287 },
  { id: "taco_peito_peru", name: "Peito de peru defumado", category: "Carnes", kcal: 99, protein: 14.0, carb: 4.6, fat: 2.8, fiber: 0, sodium: 1014, iron: 1.0, zinc: 1.4, vitB12: 0.4 },

  // Ovos
  { id: "taco_ovo_inteiro_cozido", name: "Ovo de galinha inteiro cozido", category: "Ovos", kcal: 146, protein: 13.3, carb: 0.6, fat: 9.5, fiber: 0, sodium: 168, calcium: 50, iron: 1.2, magnesium: 11, zinc: 1.0, potassium: 130, vitA: 140, vitD: 1.0, vitB12: 1.3 },
  { id: "taco_ovo_clara_cozida", name: "Clara de ovo cozida", category: "Ovos", kcal: 50, protein: 11.0, carb: 0.7, fat: 0, fiber: 0, sodium: 195, calcium: 7, magnesium: 11, potassium: 163, vitB12: 0.1 },
  { id: "taco_ovo_gema_cozida", name: "Gema de ovo cozida", category: "Ovos", kcal: 353, protein: 13.6, carb: 0.6, fat: 32.5, fiber: 0, sodium: 51, calcium: 130, iron: 3.0, zinc: 2.4, potassium: 95, vitA: 380, vitD: 5.4, vitB12: 2.0 },
  { id: "taco_ovo_frito", name: "Ovo frito", category: "Ovos", kcal: 240, protein: 14.0, carb: 0.8, fat: 19.8, fiber: 0, sodium: 178, calcium: 54, iron: 2.0, zinc: 1.2, vitA: 150, vitD: 1.0, vitB12: 1.4 },

  // Peixes
  { id: "taco_atum_conserva", name: "Atum em conserva (lata)", category: "Peixes", kcal: 121, protein: 25.2, carb: 0, fat: 1.8, fiber: 0, sodium: 397, iron: 1.4, zinc: 0.7, potassium: 220, vitD: 4.7, vitB12: 4.0, magnesium: 27 },
  { id: "taco_salmao_grelhado", name: "Salmão grelhado", category: "Peixes", kcal: 220, protein: 23.7, carb: 0, fat: 13.6, fiber: 0, sodium: 59, iron: 0.4, zinc: 0.6, potassium: 380, magnesium: 30, vitD: 13.0, vitB12: 3.0 },
  { id: "taco_tilapia_cozida", name: "Tilápia cozida", category: "Peixes", kcal: 117, protein: 26.1, carb: 0, fat: 1.7, fiber: 0, sodium: 56, iron: 0.6, zinc: 0.5, potassium: 350, vitB12: 1.9 },
  { id: "taco_sardinha_conserva", name: "Sardinha em conserva", category: "Peixes", kcal: 240, protein: 23.7, carb: 0, fat: 16.0, fiber: 0, sodium: 488, calcium: 380, iron: 2.0, zinc: 1.5, vitD: 4.0, vitB12: 8.0 },
  { id: "taco_merluza_cozida", name: "Merluza cozida", category: "Peixes", kcal: 100, protein: 22.7, carb: 0, fat: 0.7, fiber: 0, sodium: 67, iron: 0.5, zinc: 0.5, vitB12: 1.0, vitD: 1.0 },

  // Leite e derivados
  { id: "taco_leite_integral", name: "Leite de vaca integral", category: "Laticínios", kcal: 61, protein: 2.9, carb: 4.3, fat: 3.2, fiber: 0, sodium: 40, densityGperMl: 1.03, calcium: 113, magnesium: 11, potassium: 144, vitA: 31, vitB12: 0.4 },
  { id: "taco_leite_desnatado", name: "Leite de vaca desnatado", category: "Laticínios", kcal: 35, protein: 3.4, carb: 4.9, fat: 0.1, fiber: 0, sodium: 52, densityGperMl: 1.035, calcium: 121, magnesium: 11, potassium: 156, vitB12: 0.5 },
  { id: "taco_iogurte_natural_integral", name: "Iogurte natural integral", category: "Laticínios", kcal: 51, protein: 4.1, carb: 1.9, fat: 3.0, fiber: 0, sodium: 47, densityGperMl: 1.03, calcium: 143, magnesium: 13, potassium: 187, vitB12: 0.5 },
  { id: "taco_iogurte_natural_desnatado", name: "Iogurte natural desnatado", category: "Laticínios", kcal: 41, protein: 4.1, carb: 5.4, fat: 0.5, fiber: 0, sodium: 52, densityGperMl: 1.03, calcium: 152, potassium: 198, vitB12: 0.5 },
  { id: "taco_iogurte_grego_natural", name: "Iogurte grego natural", category: "Laticínios", kcal: 97, protein: 5.0, carb: 9.0, fat: 5.0, fiber: 0, sodium: 36, densityGperMl: 1.05, calcium: 100, potassium: 141, vitB12: 0.7 },
  { id: "taco_queijo_minas_frescal", name: "Queijo minas frescal", category: "Laticínios", kcal: 264, protein: 17.4, carb: 3.2, fat: 20.2, fiber: 0, sodium: 38, calcium: 257, potassium: 109, vitB12: 0.5, zinc: 1.6 },
  { id: "taco_queijo_mussarela", name: "Queijo mussarela", category: "Laticínios", kcal: 330, protein: 22.6, carb: 3.0, fat: 25.0, fiber: 0, sodium: 512, calcium: 875, potassium: 70, vitB12: 1.2, zinc: 2.5 },
  { id: "taco_queijo_cottage", name: "Queijo cottage", category: "Laticínios", kcal: 88, protein: 13.3, carb: 2.7, fat: 3.0, fiber: 0, sodium: 379, calcium: 91, potassium: 90, vitB12: 0.4 },
  { id: "taco_queijo_parmesao", name: "Queijo parmesão ralado", category: "Laticínios", kcal: 453, protein: 35.8, carb: 3.7, fat: 32.7, fiber: 0, sodium: 1696, calcium: 1180, potassium: 90, vitB12: 1.4, zinc: 3.0 },
  { id: "taco_requeijao", name: "Requeijão cremoso", category: "Laticínios", kcal: 257, protein: 9.6, carb: 3.3, fat: 22.6, fiber: 0, sodium: 484, calcium: 250, potassium: 95, vitB12: 0.3 },
  { id: "taco_manteiga", name: "Manteiga", category: "Laticínios", kcal: 726, protein: 0.4, carb: 0.1, fat: 82.4, fiber: 0, sodium: 579, calcium: 12, vitA: 700, vitD: 1.5 },
  { id: "taco_cream_cheese", name: "Cream cheese", category: "Laticínios", kcal: 254, protein: 6.0, carb: 4.0, fat: 24.0, fiber: 0, sodium: 388, calcium: 80, vitA: 300, vitB12: 0.3 },

  // Frutas
  { id: "taco_banana_nanica", name: "Banana nanica", category: "Frutas", kcal: 92, protein: 1.4, carb: 23.8, fat: 0.1, fiber: 1.9, sodium: 0, potassium: 376, magnesium: 27, vitC: 5.9 },
  { id: "taco_banana_prata", name: "Banana prata", category: "Frutas", kcal: 98, protein: 1.3, carb: 26.0, fat: 0.1, fiber: 2.0, sodium: 1, potassium: 358, vitC: 6.5, magnesium: 26 },
  { id: "taco_maca_com_casca", name: "Maçã com casca", category: "Frutas", kcal: 56, protein: 0.3, carb: 15.2, fat: 0, fiber: 1.3, sodium: 0, potassium: 75, vitC: 2.4 },
  { id: "taco_laranja_pera", name: "Laranja pera", category: "Frutas", kcal: 37, protein: 1.0, carb: 8.9, fat: 0.1, fiber: 0.8, sodium: 0, calcium: 35, potassium: 163, vitC: 56.9 },
  { id: "taco_mamao_papaia", name: "Mamão papaia", category: "Frutas", kcal: 40, protein: 0.5, carb: 10.4, fat: 0.1, fiber: 1.0, sodium: 3, potassium: 257, vitA: 95, vitC: 82.0 },
  { id: "taco_manga", name: "Manga", category: "Frutas", kcal: 64, protein: 0.7, carb: 16.4, fat: 0.2, fiber: 1.6, sodium: 1, potassium: 138, vitA: 54, vitC: 17.4 },
  { id: "taco_uva_italia", name: "Uva itália", category: "Frutas", kcal: 53, protein: 0.7, carb: 13.6, fat: 0.2, fiber: 0.9, sodium: 1, potassium: 159, vitC: 3.0 },
  { id: "taco_morango", name: "Morango", category: "Frutas", kcal: 30, protein: 0.9, carb: 6.8, fat: 0.3, fiber: 1.7, sodium: 1, potassium: 167, vitC: 63.6 },
  { id: "taco_abacate", name: "Abacate", category: "Frutas", kcal: 96, protein: 1.2, carb: 6.0, fat: 8.4, fiber: 6.3, sodium: 2, potassium: 206, magnesium: 22, vitC: 8.7 },
  { id: "taco_melancia", name: "Melancia", category: "Frutas", kcal: 33, protein: 0.9, carb: 8.1, fat: 0.2, fiber: 0.1, sodium: 2, potassium: 84, vitC: 6.1 },
  { id: "taco_melao", name: "Melão", category: "Frutas", kcal: 29, protein: 0.7, carb: 7.5, fat: 0, fiber: 0.3, sodium: 11, potassium: 195, vitC: 17.0, vitA: 33 },
  { id: "taco_abacaxi", name: "Abacaxi", category: "Frutas", kcal: 48, protein: 0.9, carb: 12.3, fat: 0.1, fiber: 1.0, sodium: 1, potassium: 131, vitC: 47.8 },
  { id: "taco_pera", name: "Pera", category: "Frutas", kcal: 53, protein: 0.4, carb: 14.0, fat: 0.1, fiber: 3.0, sodium: 0, potassium: 110, vitC: 4.0 },
  { id: "taco_kiwi", name: "Kiwi", category: "Frutas", kcal: 51, protein: 1.4, carb: 11.7, fat: 0.5, fiber: 2.7, sodium: 5, potassium: 312, vitC: 92.7, calcium: 34 },

  // Verduras e legumes
  { id: "taco_alface_crua", name: "Alface crespa crua", category: "Vegetais", kcal: 11, protein: 1.4, carb: 1.7, fat: 0.2, fiber: 2.0, sodium: 7, potassium: 247, vitA: 86, vitC: 6.0, calcium: 40 },
  { id: "taco_tomate_cru", name: "Tomate cru", category: "Vegetais", kcal: 15, protein: 1.1, carb: 3.1, fat: 0.2, fiber: 1.2, sodium: 4, potassium: 222, vitA: 38, vitC: 21.0 },
  { id: "taco_cenoura_crua", name: "Cenoura crua", category: "Vegetais", kcal: 34, protein: 1.3, carb: 7.7, fat: 0.2, fiber: 3.2, sodium: 65, potassium: 320, vitA: 1300, vitC: 5.9, calcium: 27 },
  { id: "taco_cenoura_cozida", name: "Cenoura cozida", category: "Vegetais", kcal: 30, protein: 0.8, carb: 6.7, fat: 0.2, fiber: 2.6, sodium: 56, potassium: 235, vitA: 1380, vitC: 2.5, calcium: 27 },
  { id: "taco_brocolis_cozido", name: "Brócolis cozido", category: "Vegetais", kcal: 25, protein: 2.1, carb: 4.0, fat: 0.4, fiber: 3.4, sodium: 4, calcium: 51, iron: 0.5, potassium: 188, vitC: 42.0, vitA: 31, magnesium: 21 },
  { id: "taco_couve_refogada", name: "Couve manteiga refogada", category: "Vegetais", kcal: 90, protein: 3.6, carb: 9.4, fat: 4.6, fiber: 5.7, sodium: 12, calcium: 177, iron: 0.5, potassium: 280, vitC: 96.0, vitA: 270, magnesium: 18 },
  { id: "taco_espinafre_cozido", name: "Espinafre cozido", category: "Vegetais", kcal: 21, protein: 2.2, carb: 1.5, fat: 0.5, fiber: 1.9, sodium: 113, calcium: 112, iron: 2.5, potassium: 369, vitA: 469, magnesium: 79, vitC: 9.0 },
  { id: "taco_pepino_cru", name: "Pepino cru", category: "Vegetais", kcal: 10, protein: 0.9, carb: 2.0, fat: 0, fiber: 1.0, sodium: 2, potassium: 144, vitC: 2.4 },
  { id: "taco_pimentao_verde", name: "Pimentão verde cru", category: "Vegetais", kcal: 21, protein: 0.9, carb: 4.9, fat: 0.2, fiber: 2.6, sodium: 3, potassium: 195, vitC: 100.0, vitA: 18 },
  { id: "taco_cebola_crua", name: "Cebola crua", category: "Vegetais", kcal: 39, protein: 1.7, carb: 8.9, fat: 0, fiber: 2.2, sodium: 2, potassium: 176, vitC: 5.9 },
  { id: "taco_alho_cru", name: "Alho cru", category: "Vegetais", kcal: 113, protein: 7.0, carb: 23.9, fat: 0.2, fiber: 4.3, sodium: 6, potassium: 535, vitC: 31.0, calcium: 18, magnesium: 21 },
  { id: "taco_beterraba_cozida", name: "Beterraba cozida", category: "Vegetais", kcal: 32, protein: 1.3, carb: 7.2, fat: 0.1, fiber: 1.9, sodium: 39, iron: 0.3, potassium: 244, magnesium: 17, vitC: 3.0 },
  { id: "taco_batata_inglesa_cozida", name: "Batata inglesa cozida", category: "Vegetais", kcal: 52, protein: 1.2, carb: 11.9, fat: 0, fiber: 1.3, sodium: 2, potassium: 302, vitC: 6.0, magnesium: 17 },
  { id: "taco_batata_doce_cozida", name: "Batata doce cozida", category: "Vegetais", kcal: 77, protein: 0.6, carb: 18.4, fat: 0.1, fiber: 2.2, sodium: 9, potassium: 232, vitA: 770, vitC: 16.9, magnesium: 17 },
  { id: "taco_mandioca_cozida", name: "Mandioca cozida", category: "Vegetais", kcal: 125, protein: 0.6, carb: 30.1, fat: 0.3, fiber: 1.6, sodium: 9, potassium: 60, vitC: 21.0, calcium: 25 },
  { id: "taco_mandioquinha_cozida", name: "Mandioquinha cozida", category: "Vegetais", kcal: 91, protein: 0.6, carb: 21.0, fat: 0.1, fiber: 1.6, sodium: 6, potassium: 213, vitC: 15.0 },
  { id: "taco_abobora_cozida", name: "Abóbora cozida", category: "Vegetais", kcal: 12, protein: 1.1, carb: 2.2, fat: 0.1, fiber: 1.0, sodium: 1, potassium: 250, vitA: 240, vitC: 7.0 },
  { id: "taco_abobrinha_cozida", name: "Abobrinha cozida", category: "Vegetais", kcal: 15, protein: 0.6, carb: 3.0, fat: 0.2, fiber: 1.6, sodium: 1, potassium: 200, vitC: 4.0 },
  { id: "taco_chuchu_cozido", name: "Chuchu cozido", category: "Vegetais", kcal: 17, protein: 0.4, carb: 4.2, fat: 0.1, fiber: 1.0, sodium: 1, potassium: 159, vitC: 5.0 },
  { id: "taco_couve_flor_cozida", name: "Couve-flor cozida", category: "Vegetais", kcal: 19, protein: 1.2, carb: 4.4, fat: 0.1, fiber: 2.1, sodium: 6, potassium: 226, vitC: 47.0, calcium: 18 },
  { id: "taco_rucula", name: "Rúcula crua", category: "Vegetais", kcal: 13, protein: 1.8, carb: 2.0, fat: 0.3, fiber: 1.7, sodium: 9, calcium: 117, iron: 1.5, potassium: 369, vitA: 119, vitC: 91.0, magnesium: 47 },

  // Oleaginosas e sementes
  { id: "taco_castanha_para", name: "Castanha-do-pará", category: "Oleaginosas", kcal: 643, protein: 14.5, carb: 15.1, fat: 63.5, fiber: 7.9, sodium: 2, calcium: 146, iron: 2.4, magnesium: 376, potassium: 651, zinc: 4.2 },
  { id: "taco_castanha_caju", name: "Castanha de caju", category: "Oleaginosas", kcal: 570, protein: 18.5, carb: 28.7, fat: 46.3, fiber: 3.7, sodium: 16, calcium: 37, iron: 6.7, magnesium: 290, potassium: 660, zinc: 5.6 },
  { id: "taco_amendoim_torrado", name: "Amendoim torrado", category: "Oleaginosas", kcal: 544, protein: 22.5, carb: 20.3, fat: 43.9, fiber: 8.0, sodium: 5, calcium: 92, iron: 4.6, magnesium: 178, potassium: 740, zinc: 3.3 },
  { id: "taco_amendoa", name: "Amêndoa", category: "Oleaginosas", kcal: 581, protein: 18.6, carb: 19.5, fat: 47.3, fiber: 11.6, sodium: 5, calcium: 240, iron: 3.7, magnesium: 270, potassium: 740, zinc: 3.0 },
  { id: "taco_noz", name: "Noz", category: "Oleaginosas", kcal: 620, protein: 14.0, carb: 18.4, fat: 59.4, fiber: 7.2, sodium: 2, calcium: 98, iron: 2.9, magnesium: 158, potassium: 441, zinc: 3.1 },
  { id: "taco_pasta_amendoim", name: "Pasta de amendoim integral", category: "Oleaginosas", kcal: 588, protein: 23.0, carb: 17.0, fat: 51.0, fiber: 8.0, sodium: 17, calcium: 50, iron: 5.0, magnesium: 180, potassium: 660, zinc: 3.0 },
  { id: "taco_chia", name: "Semente de chia", category: "Oleaginosas", kcal: 486, protein: 16.5, carb: 42.1, fat: 30.7, fiber: 34.4, sodium: 16, calcium: 631, iron: 7.7, magnesium: 335, potassium: 407, zinc: 4.6 },
  { id: "taco_linhaca", name: "Linhaça (semente)", category: "Oleaginosas", kcal: 495, protein: 14.1, carb: 43.3, fat: 32.3, fiber: 33.5, sodium: 9, calcium: 255, iron: 5.7, magnesium: 392, potassium: 813, zinc: 4.3 },

  // Óleos
  { id: "taco_azeite_oliva", name: "Azeite de oliva extra virgem", category: "Óleos", kcal: 884, protein: 0, carb: 0, fat: 100.0, fiber: 0, sodium: 0, densityGperMl: 0.915 },
  { id: "taco_oleo_soja", name: "Óleo de soja", category: "Óleos", kcal: 884, protein: 0, carb: 0, fat: 100.0, fiber: 0, sodium: 0, densityGperMl: 0.92 },
  { id: "taco_oleo_coco", name: "Óleo de coco", category: "Óleos", kcal: 892, protein: 0, carb: 0, fat: 99.1, fiber: 0, sodium: 0, densityGperMl: 0.92 },

  // Bebidas
  { id: "taco_cafe_preto", name: "Café preto sem açúcar (infusão)", category: "Bebidas", kcal: 9, protein: 0.7, carb: 1.3, fat: 0.1, fiber: 0, sodium: 2, densityGperMl: 1.0, potassium: 49, magnesium: 3 },
  { id: "taco_suco_laranja", name: "Suco de laranja natural", category: "Bebidas", kcal: 41, protein: 0.7, carb: 9.5, fat: 0, fiber: 0.1, sodium: 1, densityGperMl: 1.045, potassium: 200, vitC: 53.0, calcium: 11 },
  { id: "taco_agua_coco", name: "Água de coco", category: "Bebidas", kcal: 22, protein: 0.1, carb: 5.3, fat: 0.1, fiber: 0.1, sodium: 7, densityGperMl: 1.02, potassium: 250, magnesium: 25, calcium: 24 },

  // Suplementos comuns (valores médios de rótulo)
  { id: "supl_whey_concentrado", name: "Whey protein concentrado (médio)", category: "Suplementos", kcal: 400, protein: 80.0, carb: 8.0, fat: 5.0, fiber: 0, sodium: 250, calcium: 500, iron: 1.5, potassium: 420, magnesium: 80 },
  { id: "supl_whey_isolado", name: "Whey protein isolado (médio)", category: "Suplementos", kcal: 380, protein: 90.0, carb: 2.0, fat: 1.0, fiber: 0, sodium: 280, calcium: 350, iron: 0.5, potassium: 380, magnesium: 40 },
  { id: "supl_albumina", name: "Albumina", category: "Suplementos", kcal: 376, protein: 80.0, carb: 4.0, fat: 0.5, fiber: 0, sodium: 1300, calcium: 30, iron: 1.5, potassium: 1300 },

  // Doces e açúcares
  { id: "taco_acucar_refinado", name: "Açúcar refinado", category: "Doces", kcal: 387, protein: 0, carb: 99.6, fat: 0, fiber: 0, sodium: 1 },
  { id: "taco_mel", name: "Mel de abelha", category: "Doces", kcal: 309, protein: 0.4, carb: 84.0, fat: 0, fiber: 0, sodium: 4, potassium: 52, vitC: 0.5 },
  { id: "taco_chocolate_amargo_70", name: "Chocolate amargo 70%", category: "Doces", kcal: 543, protein: 6.0, carb: 38.0, fat: 38.0, fiber: 11.0, sodium: 24, iron: 11.0, magnesium: 228, potassium: 715, zinc: 3.3, calcium: 73 },
  { id: "taco_chocolate_leite", name: "Chocolate ao leite", category: "Doces", kcal: 535, protein: 7.6, carb: 59.4, fat: 30.3, fiber: 1.7, sodium: 79, calcium: 189, iron: 2.4, magnesium: 63, potassium: 372, vitB12: 0.7 },
];
