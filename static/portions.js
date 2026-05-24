// Porções comuns por alimento. Mapa id → array de porções.
// Cada porção: { label, amount, unit }.
// "amount" + "unit" são tratados como qualquer entrada (ml é convertido por densidade).

const FOOD_PORTIONS = {
  // ========= Ovos =========
  taco_ovo_inteiro_cozido: [
    { label: "1 ovo médio", amount: 50, unit: "g" },
    { label: "1 ovo grande", amount: 60, unit: "g" },
    { label: "2 ovos", amount: 100, unit: "g" },
  ],
  taco_ovo_frito: [
    { label: "1 ovo", amount: 50, unit: "g" },
    { label: "2 ovos", amount: 100, unit: "g" },
  ],
  taco_ovo_clara_cozida: [
    { label: "1 clara", amount: 35, unit: "g" },
    { label: "2 claras", amount: 70, unit: "g" },
  ],
  taco_ovo_gema_cozida: [
    { label: "1 gema", amount: 17, unit: "g" },
  ],

  // ========= Pães BR =========
  taco_pao_frances: [
    { label: "1 unidade", amount: 50, unit: "g" },
    { label: "meio pão", amount: 25, unit: "g" },
  ],
  taco_pao_forma_integral: [
    { label: "1 fatia", amount: 25, unit: "g" },
    { label: "2 fatias", amount: 50, unit: "g" },
  ],

  // ========= Pães FR =========
  fr_baguette_tradition: [
    { label: "1 tranche", amount: 30, unit: "g" },
    { label: "1/4 baguette", amount: 65, unit: "g" },
    { label: "1/2 baguette", amount: 125, unit: "g" },
  ],
  fr_pain_complet: [
    { label: "1 tranche", amount: 40, unit: "g" },
  ],
  fr_pain_seigle: [
    { label: "1 tranche", amount: 40, unit: "g" },
  ],
  fr_croissant: [
    { label: "1 unidade", amount: 60, unit: "g" },
  ],
  fr_pain_chocolat: [
    { label: "1 unidade", amount: 65, unit: "g" },
  ],
  fr_brioche: [
    { label: "1 tranche", amount: 35, unit: "g" },
  ],
  fr_biscotte: [
    { label: "1 unidade", amount: 10, unit: "g" },
    { label: "3 unidades", amount: 30, unit: "g" },
  ],

  // ========= Frutas BR =========
  taco_banana_nanica: [
    { label: "1 unidade pequena", amount: 90, unit: "g" },
    { label: "1 unidade média", amount: 120, unit: "g" },
  ],
  taco_banana_prata: [
    { label: "1 unidade", amount: 80, unit: "g" },
  ],
  taco_maca_com_casca: [
    { label: "1 unidade pequena", amount: 100, unit: "g" },
    { label: "1 unidade média", amount: 150, unit: "g" },
    { label: "1 unidade grande", amount: 200, unit: "g" },
  ],
  taco_laranja_pera: [
    { label: "1 unidade", amount: 130, unit: "g" },
  ],
  taco_mamao_papaia: [
    { label: "1 fatia", amount: 140, unit: "g" },
    { label: "metade", amount: 300, unit: "g" },
  ],
  taco_kiwi: [
    { label: "1 unidade", amount: 75, unit: "g" },
  ],
  taco_morango: [
    { label: "1 morango médio", amount: 12, unit: "g" },
    { label: "1 xícara", amount: 150, unit: "g" },
  ],

  // ========= Frutas FR =========
  fr_pomme_granny: [{ label: "1 unidade", amount: 180, unit: "g" }],
  fr_pomme_pinklady: [{ label: "1 unidade", amount: 180, unit: "g" }],
  fr_poire_conference: [{ label: "1 unidade", amount: 160, unit: "g" }],
  fr_peche: [{ label: "1 unidade", amount: 150, unit: "g" }],
  fr_abricot: [{ label: "1 unidade", amount: 40, unit: "g" }],
  fr_clementine: [{ label: "1 unidade", amount: 60, unit: "g" }],
  fr_figue: [{ label: "1 unidade", amount: 60, unit: "g" }],
  fr_prune: [{ label: "1 unidade", amount: 50, unit: "g" }],

  // ========= Arroz / Massas / Feijões =========
  taco_arroz_branco_cozido: [
    { label: "1 colher de servir", amount: 25, unit: "g" },
    { label: "1 escumadeira", amount: 100, unit: "g" },
    { label: "1 porção", amount: 150, unit: "g" },
  ],
  taco_arroz_integral_cozido: [
    { label: "1 colher de servir", amount: 25, unit: "g" },
    { label: "1 porção", amount: 150, unit: "g" },
  ],
  taco_feijao_carioca: [
    { label: "1 colher de sopa", amount: 25, unit: "g" },
    { label: "1 concha", amount: 110, unit: "g" },
  ],
  taco_feijao_preto: [
    { label: "1 concha", amount: 110, unit: "g" },
  ],
  taco_macarrao_cozido: [
    { label: "1 escumadeira", amount: 100, unit: "g" },
    { label: "1 porção", amount: 150, unit: "g" },
  ],
  fr_pates_blanches: [
    { label: "1 portion", amount: 150, unit: "g" },
    { label: "1 grande portion", amount: 200, unit: "g" },
  ],
  fr_pates_completes: [
    { label: "1 portion", amount: 150, unit: "g" },
  ],
  fr_riz_basmati: [
    { label: "1 portion", amount: 150, unit: "g" },
  ],
  fr_lentilles_puy: [
    { label: "1 portion", amount: 150, unit: "g" },
  ],

  // ========= Óleos / gorduras (em ml e g) =========
  taco_azeite_oliva: [
    { label: "1 colher de chá", amount: 5, unit: "ml" },
    { label: "1 colher de sopa", amount: 15, unit: "ml" },
    { label: "1 fio", amount: 5, unit: "ml" },
  ],
  taco_oleo_soja: [
    { label: "1 colher de sopa", amount: 15, unit: "ml" },
  ],
  fr_huile_colza: [
    { label: "1 c. à café", amount: 5, unit: "ml" },
    { label: "1 c. à soupe", amount: 15, unit: "ml" },
  ],
  fr_huile_tournesol: [
    { label: "1 c. à soupe", amount: 15, unit: "ml" },
  ],
  taco_manteiga: [
    { label: "1 colher de chá", amount: 5, unit: "g" },
    { label: "1 colher de sopa", amount: 15, unit: "g" },
  ],
  fr_beurre_doux: [
    { label: "1 noix", amount: 10, unit: "g" },
    { label: "1 c. à soupe", amount: 15, unit: "g" },
  ],
  fr_beurre_demi_sel: [
    { label: "1 noix", amount: 10, unit: "g" },
  ],

  // ========= Iogurtes e leite =========
  taco_iogurte_natural_integral: [
    { label: "1 pote", amount: 170, unit: "g" },
  ],
  taco_iogurte_natural_desnatado: [
    { label: "1 pote", amount: 170, unit: "g" },
  ],
  taco_iogurte_grego_natural: [
    { label: "1 pote", amount: 130, unit: "g" },
  ],
  taco_leite_integral: [
    { label: "1 copo", amount: 200, unit: "ml" },
    { label: "1 xícara", amount: 240, unit: "ml" },
  ],
  taco_leite_desnatado: [
    { label: "1 copo", amount: 200, unit: "ml" },
  ],
  fr_lait_demi_ecreme: [
    { label: "1 verre", amount: 200, unit: "ml" },
    { label: "1 bol", amount: 250, unit: "ml" },
  ],
  fr_lait_entier: [
    { label: "1 verre", amount: 200, unit: "ml" },
  ],
  fr_lait_ecreme: [
    { label: "1 verre", amount: 200, unit: "ml" },
  ],
  fr_yaourt_nature: [
    { label: "1 pot", amount: 125, unit: "g" },
  ],
  fr_yaourt_nature_0: [
    { label: "1 pot", amount: 125, unit: "g" },
  ],
  fr_yaourt_grec: [
    { label: "1 pot", amount: 150, unit: "g" },
  ],
  fr_skyr: [
    { label: "1 pot", amount: 150, unit: "g" },
  ],
  fr_fromage_blanc_0: [
    { label: "1 portion", amount: 100, unit: "g" },
  ],
  fr_fromage_blanc_20: [
    { label: "1 portion", amount: 100, unit: "g" },
  ],
  fr_petit_suisse_0: [
    { label: "1 unidade", amount: 60, unit: "g" },
  ],
  fr_creme_fraiche_30: [
    { label: "1 c. à soupe", amount: 15, unit: "ml" },
  ],
  fr_creme_fraiche_15: [
    { label: "1 c. à soupe", amount: 15, unit: "ml" },
  ],

  // ========= Queijos =========
  taco_queijo_minas_frescal: [
    { label: "1 fatia", amount: 30, unit: "g" },
  ],
  taco_queijo_mussarela: [
    { label: "1 fatia", amount: 25, unit: "g" },
  ],
  taco_queijo_parmesao: [
    { label: "1 colher de sopa", amount: 5, unit: "g" },
  ],
  fr_camembert: [
    { label: "1 portion (1/8)", amount: 30, unit: "g" },
  ],
  fr_brie: [
    { label: "1 portion", amount: 30, unit: "g" },
  ],
  fr_comte: [
    { label: "1 portion", amount: 30, unit: "g" },
  ],
  fr_roquefort: [
    { label: "1 portion", amount: 25, unit: "g" },
  ],
  fr_emmental: [
    { label: "1 tranche", amount: 20, unit: "g" },
  ],

  // ========= Carnes / charcuterie =========
  taco_frango_peito_grelhado: [
    { label: "1 filé pequeno", amount: 100, unit: "g" },
    { label: "1 filé médio", amount: 150, unit: "g" },
  ],
  taco_presunto_cozido: [
    { label: "1 fatia", amount: 15, unit: "g" },
  ],
  taco_peito_peru: [
    { label: "1 fatia", amount: 15, unit: "g" },
  ],
  fr_jambon_paris: [
    { label: "1 tranche", amount: 40, unit: "g" },
  ],
  fr_jambon_cru: [
    { label: "1 tranche", amount: 15, unit: "g" },
  ],
  fr_saucisson_sec: [
    { label: "1 rondelle", amount: 5, unit: "g" },
    { label: "5 rondelles", amount: 25, unit: "g" },
  ],
  fr_steak_hache_5: [
    { label: "1 steak", amount: 100, unit: "g" },
    { label: "1 grand steak", amount: 125, unit: "g" },
  ],
  fr_steak_hache_15: [
    { label: "1 steak", amount: 100, unit: "g" },
  ],

  // ========= Oleaginosas =========
  taco_castanha_para: [
    { label: "1 unidade", amount: 5, unit: "g" },
    { label: "1 punhado", amount: 25, unit: "g" },
  ],
  taco_castanha_caju: [
    { label: "1 punhado", amount: 30, unit: "g" },
  ],
  taco_amendoim_torrado: [
    { label: "1 punhado", amount: 30, unit: "g" },
  ],
  taco_amendoa: [
    { label: "1 unidade", amount: 1.2, unit: "g" },
    { label: "1 punhado", amount: 30, unit: "g" },
  ],
  taco_pasta_amendoim: [
    { label: "1 colher de sopa", amount: 15, unit: "g" },
  ],
  taco_chia: [
    { label: "1 colher de sopa", amount: 12, unit: "g" },
  ],
  taco_linhaca: [
    { label: "1 colher de sopa", amount: 10, unit: "g" },
  ],

  // ========= Bebidas =========
  taco_cafe_preto: [
    { label: "1 xícara", amount: 50, unit: "ml" },
    { label: "1 copo", amount: 200, unit: "ml" },
  ],
  fr_espresso: [
    { label: "1 unidade", amount: 30, unit: "ml" },
    { label: "1 double", amount: 60, unit: "ml" },
  ],
  fr_eau_gazeuse: [
    { label: "1 verre", amount: 200, unit: "ml" },
    { label: "1 bouteille", amount: 500, unit: "ml" },
  ],
  fr_biere_blonde: [
    { label: "1 demi (25cl)", amount: 250, unit: "ml" },
    { label: "1 bouteille (33cl)", amount: 330, unit: "ml" },
    { label: "1 pinte", amount: 500, unit: "ml" },
  ],
  fr_vin_rouge: [
    { label: "1 verre", amount: 125, unit: "ml" },
  ],
  fr_vin_blanc: [
    { label: "1 verre", amount: 125, unit: "ml" },
  ],
  taco_suco_laranja: [
    { label: "1 copo", amount: 200, unit: "ml" },
  ],
  taco_agua_coco: [
    { label: "1 copo", amount: 200, unit: "ml" },
  ],

  // ========= Suplementos =========
  supl_whey_concentrado: [
    { label: "1 scoop", amount: 30, unit: "g" },
    { label: "1/2 scoop", amount: 15, unit: "g" },
  ],
  supl_whey_isolado: [
    { label: "1 scoop", amount: 30, unit: "g" },
  ],
  supl_albumina: [
    { label: "1 colher de sopa", amount: 10, unit: "g" },
  ],

  // ========= Doces / espalháveis =========
  taco_acucar_refinado: [
    { label: "1 colher de chá", amount: 5, unit: "g" },
    { label: "1 colher de sopa", amount: 12, unit: "g" },
  ],
  taco_mel: [
    { label: "1 colher de chá", amount: 7, unit: "g" },
    { label: "1 colher de sopa", amount: 21, unit: "g" },
  ],
  fr_nutella: [
    { label: "1 c. à soupe", amount: 15, unit: "g" },
    { label: "1 c. à café", amount: 5, unit: "g" },
  ],
  fr_confiture_fraise: [
    { label: "1 c. à soupe", amount: 15, unit: "g" },
  ],
  taco_chocolate_amargo_70: [
    { label: "1 quadradinho", amount: 5, unit: "g" },
    { label: "1 fileira", amount: 25, unit: "g" },
  ],

  // ========= Vegetais comuns (porção média) =========
  taco_tomate_cru: [
    { label: "1 unidade média", amount: 100, unit: "g" },
  ],
  taco_alface_crua: [
    { label: "1 prato (folhas)", amount: 50, unit: "g" },
  ],
  taco_cenoura_crua: [
    { label: "1 unidade média", amount: 80, unit: "g" },
  ],
  taco_pepino_cru: [
    { label: "1 unidade média", amount: 150, unit: "g" },
  ],
  taco_batata_inglesa_cozida: [
    { label: "1 unidade média", amount: 100, unit: "g" },
  ],
  taco_batata_doce_cozida: [
    { label: "1 unidade média", amount: 150, unit: "g" },
  ],
  fr_haricot_vert: [
    { label: "1 portion", amount: 150, unit: "g" },
  ],
};
