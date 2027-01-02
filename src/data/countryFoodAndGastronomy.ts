import ch from '../data/switzerland.json'
import at from '../data/austria.json'
import type {NationalDish as ATDish} from '../types'
import { montenegroMenu } from './montenegroMenu'
import fiveEditions from './fiveEditions.json'
import {six,scenario} from './sixReviews'
import { spainFoodUSD, spainMonthly } from './spainCosts';
import { Country } from '../types';
import {
  CountryGastronomyProfile,
  NationalDish,
  MealRoutine,
  ExpatDiningHurdle,
  DietaryRestrictionGuide,
  FoodCostsAndHygiene,
} from '../types';

/**
 * Curated authentic gastronomy profiles for top expat retirement havens
 */
const CURATED_GASTRONOMY_PROFILES: Record<string, CountryGastronomyProfile> = {
  portugal: {
    countryId: 'portugal',
    countryName: 'Portugal',
    cuisineHeadline: 'Atlantic Seafood, Rustic Tascas, Sun-Drenched Olive Oil & Sacred Pastel de Nata',
    culinaryTraditionsOverview:
      'Portuguese gastronomy is deeply unpretentious, ingredient-driven, and anchored in the Atlantic Ocean. Local dining revolves around neighbourhood "tascas" (family-run bistros), where fresh fish is grilled over open charcoal, seasonal vegetables are braised in golden Alentejo olive oil, and no meal is complete without warm crusty bread, olives, and a carafe of vinho da casa. Meals are slow, social rituals accompanied by the nation’s beloved "bica" espresso culture.',
    routines: [
      {
        mealName: 'Breakfast',
        timing: '7:30 AM – 9:30 AM',
        typicalFoods: [
          'Meia de leite (milky coffee in a glass) or Galão',
          'Torrada (thick country toast lavishly spread with salty butter)',
          'Freshly baked Pastel de Nata or Croissant francês',
        ],
        culturalImportance:
          'Eaten standing up at the local pastelaria counter in 5 to 10 minutes. A quick morning social hello with neighbours.',
      },
      {
        mealName: 'Mid-Morning Coffee & Snack',
        timing: '10:30 AM – 11:30 AM',
        typicalFoods: ['Um café / Uma bica (piping hot dark espresso)', 'Pastel de Chaves (flaky meat or cheese pastry)'],
        culturalImportance:
          'The sacred coffee break. Skipping mid-morning coffee is almost unthinkable in Portuguese office and social life.',
      },
      {
        mealName: 'Lunch',
        timing: '12:30 PM – 2:30 PM',
        typicalFoods: [
          'Prato do Dia (Daily lunch special with soup, main dish, bread, wine, and espresso)',
          'Grelhados mistos (grilled pork cuts) or Dourada grelhada (grilled sea bream)',
          'Caldo Verde (collard greens & potato soup)',
        ],
        culturalImportance:
          'The principal meal of the day. Tascas pack out with workers, retirees, and families enjoying warm sit-down lunches.',
      },
      {
        mealName: 'Afternoon Snack / Merienda',
        timing: '4:30 PM – 6:00 PM',
        typicalFoods: ['Tosta mista (toasted ham & cheese sandwich on crusty bread)', 'Fresh orange juice or Imperial (small draft beer)'],
        culturalImportance:
          'A gentle bridge between lunch and late dinner, common among retirees and children after school.',
      },
      {
        mealName: 'Dinner',
        timing: '8:00 PM – 10:00 PM',
        typicalFoods: [
          'Bacalhau à Brás (shredded salted cod with straw potatoes and eggs)',
          'Cataplana de Marisco (clam, shrimp & fish stew cooked in copper cataplana pan)',
          'Polvo à Lagareiro (roasted octopus drenched in garlic olive oil and punched potatoes)',
        ],
        culturalImportance:
          'A relaxed, leisurely affair with family or friends lasting 1.5 to 2 hours over Douro or Dão red wine.',
      },
    ],
    nationalDishes: [
      {
        name: 'Bacalhau à Brás',
        localName: 'Bacalhau à Brás',
        category: 'Signature Main',
        description:
          'Shredded salted cod sautéed with paper-thin crisp straw potatoes, caramelized onions, and bound together with gently scrambled eggs, garnished with black olives and fresh parsley.',
        traditionOrHistory:
          'Originated in Lisbon’s historic Bairro Alto district by a tavern owner named Brás. It is one of the 365+ mythical ways the Portuguese cook bacalhau.',
        flavorProfile: 'Savory, rich, comforting with crispy-soft potato contrast and gentle brininess.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Legumes à Brás (made with sautéed leeks, zucchini, and mushrooms instead of cod).',
        typicalCostUSD: 13,
        typicalCostLocalCurrency: '€12.00',
        bestAuthenticPlaces: [
          'Restaurante O Polícia (Rego, Lisbon)',
          'Tasca do Chico (Bairro Alto, Lisbon)',
          'Adega das Gravatas (Carnide, Lisbon)',
        ],
      },
      {
        name: 'Pastel de Nata',
        localName: 'Pastel de Belém / Pastel de Nata',
        category: 'Dessert / Pastry',
        description:
          'Iconic blistered custard tart with crisp, multi-layered puff pastry cups filled with velvety, caramelized egg-yolk custard dusted with cinnamon and powdered sugar.',
        traditionOrHistory:
          'Created before the 18th century by Catholic monks at the Jerónimos Monastery in Santa Maria de Belém, utilizing leftover egg yolks from starching nuns’ habits.',
        flavorProfile: 'Crunchy flaky pastry shell, creamy custard with caramelized spots, warm cinnamon sweetness.',
        vegetarianFriendly: true,
        typicalCostUSD: 1.4,
        typicalCostLocalCurrency: '€1.30',
        bestAuthenticPlaces: [
          'Pastéis de Belém (Rua de Belém 84, Lisbon)',
          'Manteigaria (Chiado, Lisbon & Rua das Flores, Porto)',
          'Fábrica da Nata (Avenida da Liberdade, Lisbon)',
        ],
      },
      {
        name: 'Polvo à Lagareiro',
        localName: 'Polvo à Lagareiro',
        category: 'Seafood Delicacy',
        description:
          'Tender octopus boiled then roasted in the oven until caramelized, served submerged in a fragrant puddle of heated extra-virgin olive oil, roasted garlic cloves, and punched baked potatoes (batatas a murro).',
        traditionOrHistory:
          'Named after the "lagareiro" (the pressman in an olive oil mill), celebrating the arrival of the season’s fresh peppery olive oil.',
        flavorProfile: 'Tender buttery octopus, rich garlic-infused olive oil, earthy roasted potatoes.',
        vegetarianFriendly: false,
        typicalCostUSD: 19,
        typicalCostLocalCurrency: '€17.50',
        bestAuthenticPlaces: [
          'A Cevicheria or Solar dos Presuntos (Lisbon)',
          'Taverna dos Trovadores (Sintra)',
          'Restaurante O Pescador (Cascais)',
        ],
      },
      {
        name: 'Francesinha',
        localName: 'Francesinha',
        category: 'Signature Main',
        description:
          'Porto’s legendary sandwich stacked with wet-cured ham, linguiça sausage, roast beef or fresh steak, covered with melted cheese and smothered in a hot, thick beer and tomato gravy, crowned with a fried egg and surrounded by french fries.',
        traditionOrHistory:
          'Invented in the 1950s by Daniel da Silva, a returned emigrant from France who adapted the Croque Monsieur to hearty northern Portuguese tastes.',
        flavorProfile: 'Decadent, hearty, spicy, deeply umami beer-infused sauce.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Francesinha Vegetariana (widely available in Porto using tofu, seitan, smoked vegan sausage & vegetable beer sauce).',
        typicalCostUSD: 14,
        typicalCostLocalCurrency: '€13.00',
        bestAuthenticPlaces: [
          'Café Santiago (Rua de Passos Manuel, Porto)',
          'Cervejaria Brasão (Aliados & Coliseu, Porto)',
          'Lado B Café (Porto)',
        ],
      },
      {
        name: 'Caldo Verde',
        localName: 'Caldo Verde',
        category: 'Soup / Stew',
        description:
          'Traditional peasant soup made of pureed potatoes, onions, and garlic, simmered with finely shredded couve-galega (collard greens) and drizzled with raw olive oil, traditionally finished with a slice of chouriço sausage.',
        traditionOrHistory:
          'Originating from the Minho province in northern Portugal, this soup is considered the nation’s ultimate comfort bowl, ubiquitous at festivals like Festa de São João.',
        flavorProfile: 'Earthy, comforting, velvety potato broth with slight bitterness of tender greens.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Order "Caldo Verde sem chouriço" (tascas are happy to omit the single pork sausage slice).',
        typicalCostUSD: 3.5,
        typicalCostLocalCurrency: '€3.20',
        bestAuthenticPlaces: [
          'A Merendinha do Arco Bandeira (Rossio, Lisbon)',
          'O Buraco (Santa Catarina, Porto)',
          'Any neighbourhood tasca during Festas dos Santos Populares',
        ],
      },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Very High Awareness',
      summary:
        'Traditional Portuguese cooking is historically meat and seafood heavy, and vegetables in old-school tascas are treated as sides rather than centerpieces. However, modern Lisbon, Porto, Cascais, and the Algarve are packed with world-class vegan bistros, Indian, and Mediterranean eateries. In traditional restaurants, asking for "Legumes grelhados", "Omolete de queijo", or "Sopa de legumes sem carne" is always accommodated with warm hospitality.',
      hiddenNonVegIngredients: [
        'Lard (banha de porco) occasionally used in traditional pastry crusts (e.g. empadas)',
        'Chouriço slice simmering in vegetable soups (Caldo Verde, Sopa de Feijão)',
        'Gelatin in egg-based traditional convent sweets',
      ],
      helpfulLocalPhrases: [
        {
          phrase: 'Sou vegetariano / Sou vegano.',
          english: 'I am vegetarian / I am vegan.',
          phonetic: 'soh veh-zheh-tah-ree-AH-noo / soh veh-GAH-noo',
        },
        {
          phrase: 'Tem algum prato sem carne nem peixe?',
          english: 'Do you have any dish without meat or fish?',
          phonetic: 'tayn ahl-GOONG PRAH-too sayng KAHR-neh nayng PAY-sheh?',
        },
        {
          phrase: 'Pode tirar o chouriço da sopa, por favor?',
          english: 'Can you take the chorizo out of the soup, please?',
          phonetic: 'POH-deh tee-RAHR oo shoo-REE-soo dah SOH-pah, poor fah-VOHR?',
        },
        {
          phrase: 'Não como produtos de origem animal.',
          english: 'I do not eat animal products.',
          phonetic: 'nowng KOH-moo proh-DOO-toosh deh oh-REE-zheng ah-nee-MAHL.',
        },
      ],
      stapleVegDishes: [
        'Sopa de Legumes (pureed vegetable soup)',
        'Legumes à Brás (scrambled eggs with straw potatoes, leeks & zucchini)',
        'Torta de espinafres ou cogumelos',
        'Queijo Serra da Estrela com pão rústico (raw sheep milk cheese with crusty bread)',
        'Arroz de Feijão / Arroz de Tomate (tomato or bean braised rice)',
      ],
    },
    expatHurdles: [
      {
        title: 'Rigid Lunch Hours in Traditional Tascas',
        category: 'Meal Timings & Schedules',
        description:
          'Local tasca kitchens strictly close between 3:00 PM and 7:30 PM. Expats trying to get a hot meal at 4:30 PM find kitchens dark and only pre-made pastelaria pastries available.',
        workaroundTip:
          'Eat lunch between 12:45 PM and 2:00 PM for the freshest "Prato do Dia". If caught between hours, pastelarias serve tostas mistas and soup all day.',
      },
      {
        title: 'The "Couvert" Charge on the Table',
        category: 'Payment & Tipping',
        description:
          'When you sit down, waitstaff immediately place bread, butter, olives, cheese, and paté on the table without asking. Many new expats assume this is complimentary.',
        workaroundTip:
          'If you eat it, it will be billed individually (usually €2–€5 total). If you don’t want it, simply say "Não, obrigado" immediately or leave it untouched; you will not be charged.',
      },
      {
        title: 'Understated Seasoning & Mild Spice Profile',
        category: 'Spice & Palate Adaptation',
        description:
          'Portuguese seasoning relies purely on salt, bay leaves, garlic, and high-grade olive oil. Spicy heat is rarely integrated directly into dishes.',
        workaroundTip:
          'Ask your waiter for "piri-piri" (homemade chili oil); almost every kitchen keeps a fiery jar behind the counter for guests to drizzle to taste.',
      },
      {
        title: 'Asking for the Check ("A Conta")',
        category: 'Ordering & Etiquette',
        description:
          'Waitstaff will never bring your check unprompted, as it is considered rude and rushed in Portuguese culture. Expats often wait 20 minutes wondering why nobody brings the bill.',
        workaroundTip:
          'Make eye contact and say "A conta, por favor" or make the universal air-signing gesture. Take your time enjoying the table.',
      },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 5.5,
      casualRestaurantMealUSD: 11.0,
      midRangeDinnerForTwoUSD: 38.0,
      highEndFineDiningUSD: 95.0,
      localBeerOrWineGlassUSD: 2.2,
      specialtyCoffeeUSD: 1.8,
      groceriesVsDiningOutVerdict:
        'With €9 to €12 covering a complete 3-course "Prato do Dia" including wine and espresso at tascas, dining out casually is nearly as affordable as cooking at home for retirees.',
      waterSafety: 'Generally Safe from Tap',
      waterDetails:
        'Municipal tap water across Portugal meets strict EU drinking standards (EPAL in Lisbon) and is rigorously tested. In coastal areas with hard mineral water, simple Brita pitchers are used solely for taste preference.',
      eatingOutHygieneScore: 94,
      hygieneGuidance:
        'All food service businesses are regulated under strict EU HACCP health inspections (ASAE). Kitchens and display cases in both humble tascas and fine dining establishments are kept spotlessly clean.',
      streetFoodSafetyTips: [
        'Festa street sardine grills and bifana sandwich trailers are completely safe and turnover is extremely fast.',
        'Always check that seafood is laid over clean, fresh shaved ice in marisqueira display windows.',
      ],
      produceWashingAdvice:
        'Normal tap water rinsing is entirely sufficient for local vegetables and fruit purchased at Continente, Pingo Doce, or neighbourhood feiras.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview:
        'Every Portuguese municipality features a municipal "Mercado Municipal" open Tuesday through Sunday mornings. Stalls overflow with morning-catch sea bass, octopus, local cheeses, Alentejo cured meats, and fresh seasonal produce at a fraction of supermarket prices.',
      supermarketChains: ['Pingo Doce', 'Continente', 'Auchan', 'Lidl', 'Intermarché', 'El Corte Inglés (gourmet)'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  },

  spain: {
    countryId: 'spain',
    countryName: 'Spain',
    cuisineHeadline: 'Tapas Crawls, Sun-Cured Jamón, Coastal Paella & Legendary Late-Night Tertulias',
    culinaryTraditionsOverview:
      'Spanish gastronomy is a high-spirited social art form. Eating in Spain is rarely an isolated domestic task—it is an outdoor social event consisting of tapeo (hopping between neighborhood bars), pairing small bites with cañas (chilled draft beer) or Rioja wine, and gathering for the venerable "Menú del Día". Regional pride is fierce, from Basque pintxos and Valencian paella to Andalusian gazpacho and Galician seafood.',
    routines: [
      {
        mealName: 'Breakfast',
        timing: '8:00 AM – 9:30 AM',
        typicalFoods: [
          'Pan con Tomate (toasted crusty baguette rubbed with fresh tomato pulp, garlic, and extra virgin olive oil)',
          'Café con Leche',
          'Churros con Chocolate (weekend treat)',
        ],
        culturalImportance:
          'Light and brief. Most Spaniards eat a light bite before heading out, saving room for their second breakfast.',
      },
      {
        mealName: 'Mid-Morning Coffee & Snack',
        timing: '10:30 AM – 11:30 AM',
        typicalFoods: ['Pincho de Tortilla Española (warm potato omelette slice with baguette)', 'Fresh squeezed orange juice (Zumo de naranja)'],
        culturalImportance:
          'Known as "El Almuerzo". Cafes fill with workers stepping away from desks to chat and eat a hearty warm pincho.',
      },
      {
        mealName: 'Lunch',
        timing: '2:00 PM – 4:00 PM',
        typicalFoods: [
          'Menú del Día (3 courses: primer plato, segundo plato, bread, drink, and postre)',
          'Gazpacho or Salmorejo',
          'Arroz a la Valenciana or Lentejas con chorizo',
          'Lubina a la plancha (grilled sea bass)',
        ],
        culturalImportance:
          'The undisputed centerpiece of the Spanish day. A leisurely, uninterrupted 1 to 2 hour sit-down experience.',
      },
      {
        mealName: 'Afternoon Snack / Merienda',
        timing: '5:30 PM – 7:30 PM',
        typicalFoods: ['Café solo or cortado', 'Pastry, fruit, or small bocadillo de jamón'],
        culturalImportance:
          'Crucial energy boost because Spanish dinner is eaten substantially later than anywhere else in the Western world.',
      },
      {
        mealName: 'Dinner',
        timing: '9:00 PM – 11:30 PM',
        typicalFoods: [
          'Ir de Tapas (standing at bars sharing Patatas Bravas, Pimientos de Padrón, Gambas al Ajillo)',
          'Tabla de Jamón Ibérico de Bellota y Queso Manchego',
          'Croquetas caseras (creamy béchamel croquettes)',
        ],
        culturalImportance:
          'Informal, social, and vibrant. Diners spill into pedestrian plazas and terraces, laughing and discussing politics into midnight.',
      },
    ],
    nationalDishes: [
      {
        name: 'Paella Valenciana',
        localName: 'Paella Valenciana Tradicional',
        category: 'Signature Main',
        description:
          'Traditional saffron-infused Bomba rice cooked in a wide shallow steel pan over orange wood, layered with rabbit, chicken, green beans (bajoqueta), butter beans (garrofó), and rosemary, boasting a crispy caramelized crust on the bottom (socarrat).',
        traditionOrHistory:
          'Born in the Albufera lagoon near Valencia as a field-workers lunch dish. Authentic paella contains rabbit and chicken, never chorizo, and is strictly a lunchtime meal.',
        flavorProfile: 'Smoky, aromatic saffron, rich savory rice with crunchy socarrat bites.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Paella de Verduras (cooked with artichokes, broad beans, peppers, and wild mushrooms).',
        typicalCostUSD: spainFoodUSD(20),
        typicalCostLocalCurrency: '€20 allowance',
        bestAuthenticPlaces: [
          'Casa Carmela (Playa de la Malvarrosa, Valencia)',
          'Restaurante Levante (Benisanó, Valencia)',
          'Arrocería D’Berto or El Chiringuito (Alicante/Valencia coast)',
        ],
      },
      {
        name: 'Tortilla Española',
        localName: 'Tortilla de Patatas',
        category: 'Signature Main',
        description:
          'Classic Spanish potato omelette made by gently poaching thinly sliced potatoes and onions in copious Spanish olive oil, folding them into beaten eggs, and searing until the exterior is golden while the center remains slightly runny (poco hecha) or creamy.',
        traditionOrHistory:
          'Documented as early as 1817 in Navarre. A national debate perpetually rages over "concebollistas" (with onion) vs. "sincebollistas" (without onion).',
        flavorProfile: 'Velvety, rich egg custard texture with sweet caramelized onions and tender olive-oil infused potatoes.',
        vegetarianFriendly: true,
        typicalCostUSD: spainFoodUSD(4),
        typicalCostLocalCurrency: '€4 allowance',
        bestAuthenticPlaces: [
          'Casa Dani (Mercado de la Paz, Madrid)',
          'Bar Néstor (San Sebastián - Basque Country)',
          'El Pimpi (Málaga)',
        ],
      },
      {
        name: 'Jamón Ibérico de Bellota',
        localName: 'Jamón 100% Ibérico de Bellota (Pata Negra)',
        category: 'Signature Main',
        description:
          'Paper-thin, room-temperature hand-carved slices of cured ham from free-range black Iberian pigs that forage on acorns (bellotas) in oak dehesa pastures, cured for 36 to 48 months.',
        traditionOrHistory:
          'Spain’s undisputed culinary crown jewel. The oleic acid from acorns infiltrates the meat fat, melting instantly on the human tongue at body temperature (37°C).',
        flavorProfile: 'Nutty, deeply sweet-savory umami, silky melting fat, complex cured depth.',
        vegetarianFriendly: false,
        typicalCostUSD: spainFoodUSD(25),
        typicalCostLocalCurrency: '€25 allowance',
        bestAuthenticPlaces: [
          'Mercado San Miguel & Casa González (Madrid)',
          'Cinco Jotas (Salamanca / Jabugo)',
          'Mesón Cinco Jotas (Seville)',
        ],
      },
      {
        name: 'Gazpacho Andaluz',
        localName: 'Gazpacho Andaluz',
        category: 'Soup / Stew',
        description:
          'Chilled raw soup blended silky-smooth from vine-ripened tomatoes, cucumbers, green bell peppers, garlic, stale crusty bread, sherry vinegar (Vinagre de Jerez), and premium extra virgin olive oil.',
        traditionOrHistory:
          'Ancient Andalusian agricultural staple pre-dating tomatoes (originally Roman garlic and bread broth). Modern gazpacho was perfected in Seville and Córdoba after Columbus brought New World tomatoes.',
        flavorProfile: 'Crisp, refreshingly tart, garlic-scented, peppery olive oil finish.',
        vegetarianFriendly: true,
        typicalCostUSD: spainFoodUSD(6),
        typicalCostLocalCurrency: '€6 allowance',
        bestAuthenticPlaces: [
          'El Rinconcillo (Seville - founded 1670)',
          'Taberna Salinas (Córdoba)',
          'Bodegas Castañeda (Granada)',
        ],
      },
      {
        name: 'Pulpo a la Gallega',
        localName: 'Polbo á Feira',
        category: 'Seafood Delicacy',
        description:
          'Tender boiled octopus sliced into thick disks with copper kitchen shears over boiled potatoes, seasoned heavily with coarse sea salt crystals, spicy and sweet pimentón de la Vera paprika, and lavishly drizzled with olive oil on a round wooden platter.',
        traditionOrHistory:
          'Galician market fair dish perfected by traveling muleteers who preserved dried octopus with paprika from Extremadura.',
        flavorProfile: 'Firm yet melt-in-mouth octopus, smoky pimentón heat, sea salt crunch, earthy potatoes.',
        vegetarianFriendly: false,
        typicalCostUSD: spainFoodUSD(18),
        typicalCostLocalCurrency: '€18 allowance',
        bestAuthenticPlaces: [
          'Pulpería Melide (A Coruña)',
          'Mesón do Pulpo (Santiago de Compostela)',
          'O Pulpeiro (Vigo)',
        ],
      },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Very Easy',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Very High Awareness',
      summary:
        'Spanish culture loves vegetables, legumes, and olive oil, making it naturally friendly for vegetarians. Tapas bars feature Pimientos de Padrón, Tortilla, Berenjenas con Miel (fried eggplant with cane honey), and Escalivada (roasted peppers and onions). Spain has legally mandated allergen labelling across all hospitality menus (14 EU allergens with clear gluten, dairy, and nut icons).',
      hiddenNonVegIngredients: [
        'Jamón serrano diced cubes tossed into vegetable dishes (e.g. Habitas con jamón, Espinacas con garbanzos)',
        'Chicken or ham broth (caldo de pollo/jamón) used to cook paella and vegetable risottos',
        'Gelatin or animal fat in some traditional bakery sweets',
      ],
      helpfulLocalPhrases: [
        {
          phrase: 'Soy vegetariano / vegetariana.',
          english: 'I am vegetarian (male / female).',
          phonetic: 'soy veh-heh-tah-RYAH-noh / nah',
        },
        {
          phrase: '¿Lleva carne, jamón o caldo de pollo?',
          english: 'Does it contain meat, ham, or chicken broth?',
          phonetic: 'YEH-vah KAHR-neh, hah-MOHN oh KAHL-doh deh POH-yoh?',
        },
        {
          phrase: 'Sin carne ni pescado, por favor.',
          english: 'Without meat or fish, please.',
          phonetic: 'seen KAHR-neh nee pehs-KAH-doh, poor fah-VOHR',
        },
        {
          phrase: '¿Tienen opciones para celíacos (sin gluten)?',
          english: 'Do you have gluten-free / celiac options?',
          phonetic: 'TYEH-nehn ohp-SYOH-nehs PAH-rah seh-LEE-ah-kohs?',
        },
      ],
      stapleVegDishes: [
        'Pimientos de Padrón fritos (blistered mild green peppers with sea salt)',
        'Salmorejo sin jamón ni huevo (creamy chilled tomato and garlic soup)',
        'Berenjenas fritas con miel de caña (crisp eggplant with molasses)',
        'Tortilla de patatas con pan con tomate',
        'Champiñones al ajillo (sautéed garlic mushrooms)',
      ],
    },
    expatHurdles: [
      {
        title: 'Late Dining Timelines',
        category: 'Meal Timings & Schedules',
        description:
          'Restaurants do not open for dinner until 8:30 PM or 9:00 PM. Arriving at 7:00 PM expecting dinner will find locked dining rooms and baffled staff.',
        workaroundTip:
          'Adopt the Spanish rhythm: eat your main meal at 2:30 PM (Menú del Día), enjoy a late afternoon coffee/tostada at 6:00 PM, and go for evening tapas at 9:00 PM.',
      },
      {
        title: 'Ordering at Busy Tapas Bars',
        category: 'Ordering & Etiquette',
        description:
          'Crowded tapas bars don’t have queues or hostesses. You must squeeze to the counter, catch the bartender’s eye, and order assertively.',
        workaroundTip:
          'Make direct eye contact, raise your index finger slightly, and say "¡Oye, buenas!" or "Cuando puedas, jefe". Place your drink order first, then tapas.',
      },
      {
        title: 'Splitting the Bill ("Separar la cuenta")',
        category: 'Payment & Tipping',
        description:
          'Unlike US restaurants, Spanish waitstaff dislike itemizing checks for 6 different credit cards. Tipping is also strictly discretionary (small change only).',
        workaroundTip:
          'Elect one person to pay the full check with card, and use Bizum (Spain’s instant phone bank transfer app) or Revolut to settle between yourselves.',
      },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: spainFoodUSD(8),
      casualRestaurantMealUSD: spainMonthly.mealInexpensiveUSD,
      midRangeDinnerForTwoUSD: spainFoodUSD(60),
      highEndFineDiningUSD: spainFoodUSD(120),
      localBeerOrWineGlassUSD: spainFoodUSD(4),
      specialtyCoffeeUSD: spainFoodUSD(3),
      groceriesVsDiningOutVerdict:
        'These are budget allowances, not menu prices. Our single-adult example reserves €75 for each of four grocery shops plus five €18 meals out. Check whether a menú del día includes drinks and whether paella requires two diners.',
      waterSafety: 'Generally Safe from Tap',
      waterDetails:
        'Tap water is completely safe across Spain (Canal de Isabel II in Madrid is celebrated for exceptional mountain taste). In Mediterranean coastal resort towns, it is safe but high in calc minerals, so many residents use a Brita filter.',
      eatingOutHygieneScore: 95,
      hygieneGuidance:
        'Sanitary standards in restaurants and bars are strictly enforced by autonomous regional health inspectors. Throwing paper napkins on the floor in traditional old-school tapas bars was a historic tradition (sign of high turnover), but kitchens adhere to strict EU standards.',
      streetFoodSafetyTips: [
        'Outdoor market chiringuitos and festival food trailers are completely hygienic.',
        'Choose tapas displayed under refrigerated glass cases at the bar counter.',
      ],
      produceWashingAdvice:
        'Standard tap water wash is all that is required for fresh greens and citrus bought at municipal markets or Mercadona.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview:
        'Every district has its covered market (Mercado de Abastos) where fishmongers, butchers, and green grocers know their regular patrons by name. Seafood is delivered daily directly from coastal fish auctions (lonjas).',
      supermarketChains: ['Mercadona', 'Carrefour', 'Lidl', 'Aldi', 'Dia', 'El Corte Inglés Supermercado'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  },

  thailand: {
    countryId: 'thailand',
    countryName: 'Thailand',
    cuisineHeadline: 'Night Market Woks, Fiery Herbal Balance, Street-Cart Pad Thai & Sweet Mango Sticky Rice',
    culinaryTraditionsOverview:
      'Thai cuisine is world-renowned for its harmony of the five core tastes: sour, sweet, salty, bitter, and spicy. Thai culture does not revolve around heavy sit-down 3-course formalities; instead, locals "graze" continuously throughout the day at open-air street carts, night markets, and mom-and-pop shophouses ("raan a-han tam sang"). Dining is an informal, communal joy centered on steaming jasmine rice (Khao Hom Mali) shared with fragrant curries and stir-fried greens.',
    routines: [
      {
        mealName: 'Breakfast',
        timing: '6:30 AM – 8:30 AM',
        typicalFoods: [
          'Jok (creamy Thai rice congee with minced pork meatballs, soft poached egg, and ginger slivers)',
          'Khao Tom (clear broth rice soup with fish or shrimp)',
          'Moo Ping (marinated sweet-savory grilled pork skewers) with sticky rice in a plastic pouch',
          'Oliang (sweet traditional Thai iced coffee)',
        ],
        culturalImportance:
          'Quick, soothing, and easily picked up on street corners from sidewalk pushcarts on the morning walk.',
      },
      {
        mealName: 'Mid-Morning Coffee & Snack',
        timing: '10:00 AM – 11:30 AM',
        typicalFoods: ['Cha Yen (orange Thai iced tea with condensed milk)', 'Kluay Tod (crispy sesame-battered fried bananas)'],
        culturalImportance:
          'A sweet chilled refresh during the rising tropical heat. Thailand has an extraordinary specialty cafe and cold brew scene.',
      },
      {
        mealName: 'Lunch',
        timing: '12:00 PM – 1:30 PM',
        typicalFoods: [
          'Guay Tiew (rice noodle soup with braised beef, pork, or wontons)',
          'Pad Kra Pao Gai Khai Dao (spicy holy basil chicken with jasmine rice and crispy-edged fried egg)',
          'Khao Man Gai (poached chicken over seasoned garlic rice with ginger chili dipping sauce)',
        ],
        culturalImportance:
          'Fast, hearty, and highly customizable. Shophouse cooks whip up individual orders in flaming woks in 90 seconds.',
      },
      {
        mealName: 'Afternoon Snack / Merienda',
        timing: '3:30 PM – 5:00 PM',
        typicalFoods: [
          'Fresh cut fruit (papaya, pineapple, dragonfruit, mango) with chili-sugar dip (prik glab klua)',
          'Kanom Krok (crispy coconut custard cups)',
        ],
        culturalImportance:
          'Fruit carts on almost every street corner slice cold fresh fruit to order for 50 cents (20 THB).',
      },
      {
        mealName: 'Dinner',
        timing: '6:30 PM – 9:00 PM',
        typicalFoods: [
          'Communal Thai family dinner with Tom Yum Goong soup, Massaman Curry, and stir-fried morning glory (Pad Pak Boong)',
          'Night market grazing: Som Tum papaya salad, grilled squid skewers, and Pad Thai',
          'Mango Sticky Rice (Khao Niew Mamuang)',
        ],
        culturalImportance:
          'Communal sharing. Rather than single plated meals, dishes are placed in the center and shared with serving spoons.',
      },
    ],
    nationalDishes: [
      {
        name: 'Pad Thai Boran',
        localName: 'Pad Thai (ผัดไทย)',
        category: 'Street Food / Snack',
        description:
          'Stir-fried thin rice noodles wok-charred with tamarind paste, palm sugar, fish sauce, eggs, firm pressed yellow tofu, dried baby shrimp, and sweet preserved radish, garnished with crushed roasted peanuts, fresh bean sprouts, and lime wedge.',
        traditionOrHistory:
          'Promoted during WWII by Prime Minister Plaek Phibunsongkhram to foster national identity and conserve rice grain stocks by utilizing rice flour noodles.',
        flavorProfile: 'Balanced sweet-tart tamarind, savory umami wok-hei (breath of the wok), nutty crunch.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Pad Thai Jay (ผัดไทยเจ) - Cooked with soy sauce and lime instead of fish sauce, no egg, extra tofu.',
        typicalCostUSD: 2.2,
        typicalCostLocalCurrency: '฿70 – ฿90',
        bestAuthenticPlaces: [
          'Thip Samai Pad Thai (Pratu Phi, Bangkok)',
          'Pad Thai Fai Ta Lu by Michelin Chef Andy Yang (Dinsor Rd, Bangkok)',
          'Night markets across Chiang Mai & Hua Hin',
        ],
      },
      {
        name: 'Tom Yum Goong',
        localName: 'Tom Yum Goong (ต้มยำกุ้ง)',
        category: 'Soup / Stew',
        description:
          'Fiery, aromatic hot and sour soup infused with fresh lemongrass stalks, bruised galangal, makrut lime leaves, crushed bird’s eye chilies (prik kee noo), and fresh river prawns, finished with lime juice and evaporated milk (Tom Yum Nam Khon).',
        traditionOrHistory:
          'The quintessential soul of Central Thai cuisine, reflecting ancient riverine lifestyle and medicinal herbal wisdom.',
        flavorProfile: 'Intensely sour and citrusy, fiery chili punch, fragrant medicinal galangal and lemongrass.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Tom Yum Hed (ต้มยำเห็ด) - Made with an assortment of straw, oyster, and shimeji mushrooms in vegetable stock.',
        typicalCostUSD: 4.5,
        typicalCostLocalCurrency: '฿150 – ฿180',
        bestAuthenticPlaces: [
          'Tom Yum Goong Banglamphu (Street stall outside car park, Banglamphu, Bangkok)',
          'Rung Rueang Pork Noodles & Soups (Sukhumvit 26, Bangkok)',
          'Baan Rim Pa (Patong, Phuket)',
        ],
      },
      {
        name: 'Khao Soi Gai',
        localName: 'Khao Soi (ข้าวซอยไก่)',
        category: 'Signature Main',
        description:
          'Northern Thai coconut curry noodle soup featuring tender bone-in chicken thighs submerged in rich, fragrant golden curry broth, topped with crispy fried egg noodles and served with pickled mustard greens, raw shallots, and fresh lime.',
        traditionOrHistory:
          'Born in Chiang Mai and Northern Thailand with influences from traveling Yunnanese Muslim (Chin Haw) traders along ancient spice routes.',
        flavorProfile: 'Rich velvety coconut cream, warming turmeric and cardamom spices, tangy pickle crunch.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Khao Soi Jay (made with pressed tofu, mushrooms, and rich coconut-curry broth).',
        typicalCostUSD: 2.5,
        typicalCostLocalCurrency: '฿80 – ฿100',
        bestAuthenticPlaces: [
          'Khao Soi Lam Duan Fah Ham (Charoen Rat Rd, Chiang Mai)',
          'Khao Soi Mae Sai (Ratchaphuek Rd, Chiang Mai)',
          'Ongtong Khaosoi (Ari, Bangkok)',
        ],
      },
      {
        name: 'Som Tum Thai',
        localName: 'Som Tum (ส้มตำไทย)',
        category: 'Signature Main',
        description:
          'Crisp green shredded unripe papaya hand-pounded in a wooden mortar and pestle with bird’s eye chilies, garlic, long beans, cherry tomatoes, roasted peanuts, dried shrimp, palm sugar, tamarind, and lime juice.',
        traditionOrHistory:
          'Hailing from Isan (Northeast Thailand) with Lao roots, Som Tum is Thailand’s most universally eaten salad, eaten daily alongside sticky rice and grilled chicken (Gai Yang).',
        flavorProfile: 'Extremely fresh, intensely sour lime, sweet palm sugar, fiery chili crunch.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Som Tum Jay (ส้มตำเจ) - mortar wiped clean, no dried shrimp, no fish sauce, seasoned with soy sauce and lime.',
        typicalCostUSD: 1.8,
        typicalCostLocalCurrency: '฿60 – ฿70',
        bestAuthenticPlaces: [
          'Somtum Der (Sala Daeng, Silom, Bangkok)',
          'Jay So Somtam (Silom Soi Convent, Bangkok)',
          'Street vendors at Nimman & Old City (Chiang Mai)',
        ],
      },
      {
        name: 'Mango Sticky Rice',
        localName: 'Khao Niew Mamuang (ข้าวเหนียวมะม่วง)',
        category: 'Dessert / Pastry',
        description:
          'Warm sweet sticky rice steeped in salted coconut milk cream, served alongside sweet chilled slices of ripe golden Nam Dok Mai mango, sprinkled with toasted crispy yellow mung beans.',
        traditionOrHistory:
          'Seasonal delicacy perfected during the hot mango harvest season (March to June), now enjoyed year-round across night markets.',
        flavorProfile: 'Sweet floral mango, rich sweet-salty coconut sticky rice, pleasant mung bean crunch.',
        vegetarianFriendly: true,
        typicalCostUSD: 3.0,
        typicalCostLocalCurrency: '฿100 – ฿120',
        bestAuthenticPlaces: [
          'Mae Varee Mango Sticky Rice (Thonglor, Bangkok)',
          'Kor Panich (Tanao Rd, Bangkok - royal family supplier since 1932)',
          'Chiang Mai Night Bazaar street stalls',
        ],
      },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Very Easy',
      veganRating: 'Very Easy',
      glutenFreeRating: 'Very High Awareness',
      summary:
        'Thailand is a vegetarian paradise thanks to Buddhist traditions, but requires one crucial vigilance: traditional street stalls use Fish Sauce (Nam Pla) and Oyster Sauce (Nam Man Hoy) as default salt in nearly every stir fry. However, Thailand has an official vegan code known as "Jay" (เจ)—symbolized by a bright yellow flag with red Thai script. Any restaurant or cart with this flag is 100% strictly vegan (no meat, no seafood, no fish sauce, no eggs, no garlic/onions).',
      hiddenNonVegIngredients: [
        'Fish Sauce (Nam Pla - น้ำปลา) added to almost all vegetable soups and stir-fries',
        'Oyster Sauce (Nam Man Hoy - น้ำมันหอย) in green stir-fries like morning glory',
        'Shrimp paste (Kapi - กะปิ) used as the flavor base for green and red curry pastes',
        'Chicken powder seasoning (Knorr cubes) dissolved into vegetable noodle broths',
      ],
      helpfulLocalPhrases: [
        {
          phrase: 'Gin Jay (กินเจ)',
          english: 'I eat strictly vegan (Buddhist Jay diet).',
          phonetic: 'gin JAY (most effective phrase for zero animal products)',
        },
        {
          phrase: 'Mai sai nam pla (ไม่ใส่น้ำปลา)',
          english: 'Do not put fish sauce.',
          phonetic: 'my sigh nahm PLAH',
        },
        {
          phrase: 'Mangsawirat (มังสวิรัติ)',
          english: 'I am vegetarian (may allow egg/milk).',
          phonetic: 'mung-sah-wee-RAHT',
        },
        {
          phrase: 'Mai pet (ไม่เผ็ด) / Pet nit noi (เผ็ดนิดหน่อย)',
          english: 'Not spicy / Just a little spicy.',
          phonetic: 'my PET / pet neat NOY',
        },
      ],
      stapleVegDishes: [
        'Pad Pak Ruam Mit Jay (stir-fried mixed vegetables with soy sauce)',
        'Tom Kha Hed Jay (aromatic coconut galangal soup with mushrooms)',
        'Pad Thai Jay (vegan Pad Thai with tofu and crushed peanuts)',
        'Spring rolls (Por Pia Tod) with sweet plum sauce',
        'Massaman Curry Tofu with potatoes and peanuts',
      ],
    },
    expatHurdles: [
      {
        title: 'Extreme Chili Heat ("Pet Mak")',
        category: 'Spice & Palate Adaptation',
        description:
          'Local street woks cook with fresh bird’s eye chilies that can overwhelm foreign palates within seconds. Saying "mild" often still produces a dish with 3 whole crushed chilies.',
        workaroundTip:
          'Explicitly say "Mai Pet" (not spicy) or "Pet Nit Noi" (only a tiny bit spicy). If burned, drink milk or eat plain white jasmine rice—water will spread the capsaicin.',
      },
      {
        title: 'Street Stall Seating & Ordering',
        category: 'Ordering & Etiquette',
        description:
          'Street cart menus are frequently written exclusively in Thai script without English translations or prices.',
        workaroundTip:
          'Use the Google Translate camera live view on your phone, point to what other patrons are eating and smile, or learn 3 key dish names: Pad Kra Pao, Khao Pad (fried rice), and Pad Thai.',
      },
      {
        title: 'Eating with Fork & Spoon (No Knives)',
        category: 'Ordering & Etiquette',
        description:
          'Thai meals are eaten with a large spoon in the right hand and a fork in the left. Putting the fork directly into your mouth is traditionally considered unrefined.',
        workaroundTip:
          'Use the fork only to push food onto the spoon, and eat exclusively from the spoon. Chopsticks are reserved exclusively for noodle soups.',
      },
      {
        title: 'Sugar Added to Savory Dishes',
        category: 'Hidden Ingredients / Allergens',
        description:
          'Thai cooks frequently add white sugar or condensed milk to curries, stir-fries, and iced coffees. New expats are often surprised by sweetness in meat dishes.',
        workaroundTip:
          'Request "Mai sai nam tan" (do not add sugar) when ordering street woks, or balance sweet notes with fresh squeezed lime.',
      },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.2,
      casualRestaurantMealUSD: 5.5,
      midRangeDinnerForTwoUSD: 22.0,
      highEndFineDiningUSD: 65.0,
      localBeerOrWineGlassUSD: 2.8,
      specialtyCoffeeUSD: 2.2,
      groceriesVsDiningOutVerdict:
        'In Thailand, cooking at home is often MORE expensive and time-consuming than eating out. With complete delicious street meals costing $2 to $3 (70–100 THB), most expats rarely use their kitchen stoves.',
      waterSafety: 'Bottled or Filtered Only',
      waterDetails:
        'Never drink municipal tap water directly in Thailand. Tap water is safe for showering and brushing teeth, but drinking water must be bottled (7-Eleven sells large bottles for 40 cents) or filtered via reverse osmosis home dispensers.',
      eatingOutHygieneScore: 84,
      hygieneGuidance:
        'Street food in Thailand is extraordinarily popular, fast-moving, and generally very safe because food is cooked fresh to order at blistering wok temperatures (300°C) right before your eyes.',
      streetFoodSafetyTips: [
        'Always pick vendors with a continuous line of local Thai patrons; high turnover means ingredients never sit stagnant.',
        'Commercial ice with cylindrical tube shapes and a hole in the center is factory-purified and safe; avoid chipped ice blocks handled with bare hands.',
        'Avoid pre-cooked curries sitting in lukewarm trays late in the afternoon; order freshly wok-fried meals.',
      ],
      produceWashingAdvice:
        'Wash supermarket and market produce in filtered water or with a splash of baking soda / apple cider vinegar to remove surface pesticide residues.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview:
        'Every district has vibrant morning "Talat Sot" (fresh wet markets) opening at 5:00 AM and bustling night markets (like Chiang Mai’s Sunday Walking Street or Bangkok’s Jodd Fairs) packed with seafood grills and tropical smoothie stands.',
      supermarketChains: ['Lotus’s (Tesco)', 'Big C', 'Tops Supermarket', 'Villa Market (premium expat imports)', 'Gourmet Market (Siam Paragon)'],
      importedWesternGoodsAvailability: 'Available in Specialty Expat Delis',
    },
  },

  mexico: {
    countryId: 'mexico',
    countryName: 'Mexico',
    cuisineHeadline: 'Street Taquerías, Ancient Moles, Hand-Pressed Corn Tortillas & Fresh Ceviches',
    culinaryTraditionsOverview:
      'Traditional Mexican cuisine is so culturally monumental that UNESCO inscribed it as an Intangible Cultural Heritage of Humanity. Rooted in ancient Mesoamerican staples (corn, beans, and chilis) combined with European ingredients, Mexican food is rich, complex, and intensely varied by region. From Baja California fish tacos and Yucatecan cochinita pibil to the baroque moles of Oaxaca and Puebla, dining is an expressive, joyful celebration accompanied by fresh salsas, limes, and mezcal.',
    routines: [
      {
        mealName: 'Breakfast',
        timing: '8:00 AM – 10:00 AM',
        typicalFoods: [
          'Chilaquiles Verdes o Rojos (fried corn tortilla chips simmered in salsa, topped with crema, queso fresco, onion rings, and fried eggs)',
          'Huevos Rancheros or Motuleños',
          'Café de Olla (brewed in clay pot with cinnamon and piloncillo raw sugar)',
          'Pan dulce (sweet concha bread)',
        ],
        culturalImportance:
          'Hearty, savory, and slow. Breakfast is a revered morning feast that fuels the day until mid-afternoon.',
      },
      {
        mealName: 'Mid-Morning Coffee & Snack',
        timing: '11:00 AM – 12:00 PM',
        typicalFoods: ['Tamales al vapor (steamed masa in corn husks)', 'Jugo verde (green cactus/nopal juice)', 'Atole'],
        culturalImportance:
          'Tamale street carts outside metro stations and plaza corners provide quick, comforting nourishment.',
      },
      {
        mealName: 'Lunch',
        timing: '2:00 PM – 4:30 PM',
        typicalFoods: [
          'Comida Corrida (affordable multi-course fixed lunch: soup, rice/beans, main stew, agua fresca)',
          'Carne asada with fresh guacamole and hand-pressed corn tortillas',
          'Mole Poblano with chicken and warm tortillas',
        ],
        culturalImportance:
          'The main meal of the day ("La Comida"). Offices empty out as families and colleagues sit down together.',
      },
      {
        mealName: 'Afternoon Snack / Merienda',
        timing: '6:00 PM – 7:30 PM',
        typicalFoods: ['Agua fresca (Horchata, Jamaica hibiscus, Tamarindo)', 'Paletas (artisanal fruit popsicles)', 'Elote / Esquites (street corn with cotija cheese and mayo)'],
        culturalImportance:
          'Evening plaza strolls ("el paseo") are synonymous with grabbing a cup of esquites from street carts.',
      },
      {
        mealName: 'Dinner',
        timing: '8:30 PM – 10:30 PM',
        typicalFoods: [
          'Tacos al Pastor from sidewalk taquerías',
          'Quesadillas de comal with flor de calabaza (squash blossom) or huitlacoche',
          'Tortas (warm toasted Mexican sandwiches)',
        ],
        culturalImportance:
          'Informal and vibrant. Expats and locals cluster around taco trompo spits watching taqueros slice pork and pineapple.',
      },
    ],
    nationalDishes: [
      {
        name: 'Tacos al Pastor',
        localName: 'Tacos al Pastor',
        category: 'Street Food / Snack',
        description:
          'Thinly sliced pork marinated in achiote paste, dried guajillo and ancho chilis, and vinegar, roasted on a vertical spinning spit (trompo) topped with a peeled pineapple, sliced directly onto warm double corn tortillas with chopped cilantro, onions, and a flick of roasted pineapple.',
        traditionOrHistory:
          'Created in Puebla in the 1930s by Lebanese Christian immigrants adapting shawarma spit-roasting to local Mexican pork and chilies.',
        flavorProfile: 'Smoky, tangy achiote, caramelized pork, sweet pineapple burst, herbaceous cilantro.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Tacos de Champiñones al Pastor or Tacos de Jamaica (hibiscus flower al pastor).',
        typicalCostUSD: 1.2,
        typicalCostLocalCurrency: '$22 – $28 MXN / taco',
        bestAuthenticPlaces: [
          'Taquería El Turix (Polanco, Mexico City)',
          'El Huequito & El Vilsito (Narvarte, Mexico City)',
          'Taquería Franc (Tijuana) & Tacos Pepe (Puerto Vallarta)',
        ],
      },
      {
        name: 'Mole Poblano',
        localName: 'Mole Poblano Tradicional',
        category: 'Signature Main',
        description:
          'Luxurious, thick dark sauce crafted from over 30 roasted ingredients—including dried mulato, ancho, and pasilla chilies, Mexican dark chocolate, plantains, cloves, sesame seeds, almonds, and raisins—ladled over tender poultry and sprinkled with toasted sesame.',
        traditionOrHistory:
          'Invented in the 17th century by Sor Andrea de la Asunción at the Convent of Santa Rosa in Puebla to honor a visiting archbishop.',
        flavorProfile: 'Rich, bittersweet dark chocolate undertone, complex earthy chili warmth, subtle aromatic spices.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Mole con Enmoladas de Queso (cheese enchiladas smothered in mole sauce).',
        typicalCostUSD: 11,
        typicalCostLocalCurrency: '$200 – $240 MXN',
        bestAuthenticPlaces: [
          'El Mural de los Poblanos (Puebla)',
          'La Casa de la Abuela (Oaxaca City)',
          'Restaurante Nicos (Azcapotzalco, Mexico City)',
        ],
      },
      {
        name: 'Chiles en Nogada',
        localName: 'Chiles en Nogada',
        category: 'Signature Main',
        description:
          'Poblano chili peppers stuffed with picadillo (shredded pork and beef cooked with diced apples, pears, peaches, and raisins), bathed in a velvety chilled walnut-cream sauce (nogada), and garnished with bright red pomegranate seeds and fresh parsley.',
        traditionOrHistory:
          'Created in 1821 by Augustinian nuns in Puebla to celebrate Mexican Independence; its green chili, white sauce, and red pomegranate seeds mirror the three colors of the Mexican flag.',
        flavorProfile: 'Savory-sweet spiced meat, creamy nutty walnut sauce, tart juicy pomegranate pop.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Stuffed with sautéed wild mushrooms, plantains, and dried fruits.',
        typicalCostUSD: 16,
        typicalCostLocalCurrency: '$300 – $350 MXN',
        bestAuthenticPlaces: [
          'Fonda de Santa Clara (Puebla)',
          'Azul Histórico (Downtown Mexico City)',
          'Restaurante Las Campanas (Querétaro)',
        ],
      },
      {
        name: 'Pozole Verde / Rojo',
        localName: 'Pozole Tradicional',
        category: 'Soup / Stew',
        description:
          'Hearty pre-Hispanic ceremonial broth simmered with giant hominy corn kernels (cacahuazintle) and pork or chicken, customized table-side with lime juice, shredded iceberg lettuce, sliced radishes, dried oregano, crushed chili piquín, and crispy tostadas.',
        traditionOrHistory:
          'Ancient sacred Aztec dish cooked for emperors. Today it is the cornerstone of Mexican holidays, particularly Independence Day (El Grito, September 15).',
        flavorProfile: 'Robust, comforting hominy corn broth, herbal oregano, zesty lime, crunchy fresh radish.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Pozole de Setas (hearty oyster mushroom and zucchini blossom pozole).',
        typicalCostUSD: 6.5,
        typicalCostLocalCurrency: '$120 – $140 MXN',
        bestAuthenticPlaces: [
          'Casa de Toño (numerous locations in Mexico City - open 24/7)',
          'La Chulada Pozolería (Guadalajara)',
          'Pozolería Moctezuma (Guerrero style, CDMX)',
        ],
      },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Very Easy',
      veganRating: 'Very Easy',
      glutenFreeRating: 'Effortless & Abundant',
      summary:
        'Mexico is exceptionally hospitable for vegetarians and gluten-free eaters. Authentic Mexican corn tortillas may contain only maize, but check ingredients and cross-contact (nixtamalized corn, water, and lime). Indigenous staples like beans, squash blossoms, nopales (cactus pads), avocados, and mushrooms are omnipresent. The main caution for vegetarians is asking whether refried beans are cooked with pork lard (manteca de cerdo).',
      hiddenNonVegIngredients: [
        'Pork lard (Manteca de cerdo) frequently used in refried beans (frijoles refritos) and tamale dough',
        'Chicken bouillon (Knorr Suiza powder) commonly stirred into Mexican red rice (arroz rojo)',
        'Gelatin in traditional party desserts',
      ],
      helpfulLocalPhrases: [
        {
          phrase: 'Soy vegetariano / vegetariana.',
          english: 'I am vegetarian (male / female).',
          phonetic: 'soy veh-heh-tah-RYAH-noh / nah',
        },
        {
          phrase: '¿Los frijoles están hechos con manteca de cerdo?',
          english: 'Are the beans made with pork lard?',
          phonetic: 'lohs free-HOH-lehs ehs-TAHN EH-chohs kohn mahn-TEH-kah deh SEHR-doh?',
        },
        {
          phrase: '¿El arroz tiene caldo de pollo?',
          english: 'Does the rice have chicken broth?',
          phonetic: 'ehl ah-ROHS TYEH-neh KAHL-doh deh POH-yoh?',
        },
        {
          phrase: 'Sin carne, por favor (solo queso y verduras).',
          english: 'Without meat, please (only cheese and vegetables).',
          phonetic: 'seen KAHR-neh poor fah-VOHR (SOH-loh KEH-soh ee vehr-DOO-rahs)',
        },
      ],
      stapleVegDishes: [
        'Quesadillas de Flor de Calabaza y Huitlacoche (squash blossom & corn truffle quesadillas)',
        'Enchiladas de Queso con Salsa Verde (corn tortillas with cheese and roasted tomatillo salsa)',
        'Tacos de Nopales asados con queso panela (grilled cactus pad tacos)',
        'Guacamole fresco con totopos y pico de gallo',
        'Chilaquiles verdes con frijoles de olla (pot beans without lard)',
      ],
    },
    expatHurdles: [
      {
        title: 'The "Moctezuma’s Revenge" Stomach Adjustment',
        category: 'Spice & Palate Adaptation',
        description:
          'Newcomers often experience digestive upset during their first 2 weeks due to unfamiliar endemic microbes and spicy chili oils.',
        workaroundTip:
          'Acclimate gradually: start with cooked meals and peeled fruits, avoid raw street salads for week 1, and always ask for salsas on the side ("salsa aparte") to test heat levels.',
      },
      {
        title: 'Salsa Heat Levels ("Pica o No Pica")',
        category: 'Spice & Palate Adaptation',
        description:
          'When asking a Mexican server if a salsa is spicy, a response of "No pica nada" (doesn’t burn at all) often translates to blisteringly hot for foreign palates.',
        workaroundTip:
          'Dip the tip of your tortilla chip into the salsa to test before pouring it across your taco. Keep a bowl of guacamole or sour cream nearby.',
      },
      {
        title: 'Drinking Water Rules ("El Garrafón")',
        category: 'Meal Timings & Schedules',
        description:
          'Tap water is not potable for drinking anywhere in Mexico. New expats often wonder how to manage cooking and drinking at home.',
        workaroundTip:
          'Homes use 20-liter purified water jugs called "garrafones" delivered to your doorstep for $2.50 ($45 MXN) or install an under-sink reverse-osmosis system.',
      },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 3.2,
      casualRestaurantMealUSD: 8.5,
      midRangeDinnerForTwoUSD: 32.0,
      highEndFineDiningUSD: 85.0,
      localBeerOrWineGlassUSD: 2.2,
      specialtyCoffeeUSD: 2.5,
      groceriesVsDiningOutVerdict:
        'The weekday "Comida Corrida" lunch special ($4.00–$5.50 for soup, rice, main stew, and fruit water) makes frequent dining out overwhelmingly practical and affordable for expat retirees.',
      waterSafety: 'Bottled or Filtered Only',
      waterDetails:
        'Never drink untreated municipal tap water. All restaurants in Mexico serve ice and drinking water made from purified commercial water (agua purificada). In private homes, everyone drinks from delivered 20L garrafones.',
      eatingOutHygieneScore: 88,
      hygieneGuidance:
        'Street food hygiene has improved dramatically in Mexico. Taquerías that draw large crowds of local families, police officers, and office workers have rapid ingredient turnover and safe standards.',
      streetFoodSafetyTips: [
        'Check that the taco chef handling meat is NOT the same person taking cash payments, or wears a glove when collecting bills.',
        'Choose taquerías where meats are cooked directly in front of you over roaring flames or hot comal griddles.',
        'Squeeze fresh lime juice generously over street tacos—the natural citric acid helps digestion and provides an extra antibacterial layer.',
      ],
      produceWashingAdvice:
        'Soak raw fruits and vegetables from municipal markets in water with 5–8 drops of colloidal silver disinfectant (Microdyn, sold at every grocery checkout in Mexico for $1.50) for 10 minutes.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview:
        'Traditional municipal markets (Mercados Públicos) and weekly roving street markets (Tianguis) feature mountains of fresh avocados, mangos, papayas, and freshly pressed tortillas at pennies on the dollar.',
      supermarketChains: ['Chedraui Selecto', 'La Comer (gourmet expat favorite)', 'Soriana', 'Walmart México', 'Costco México'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  },

  'costa-rica': {
    countryId: 'costa-rica',
    countryName: 'Costa Rica',
    cuisineHeadline: 'Pura Vida Comfort, Breakfast Gallo Pinto, Soda Casados & Fresh Farm-to-Table Fruit',
    culinaryTraditionsOverview:
      'Costa Rican food ("comida típica") is gentle, hearty, colorful, and built around wholesome farm staples: black beans, rice, sweet plantains, fresh white cheese, and garden-fresh vegetables. Eating out is centered around "Sodas"—friendly family-run diners where generous home-cooked plates called "Casados" are served alongside fresh tropical fruit juices. Unlike its northern neighbours, Costa Rican food is remarkably non-spicy, relying instead on Salsa Lizano (a beloved sweet-savory vegetable sauce).',
    routines: [
      {
        mealName: 'Breakfast',
        timing: '6:30 AM – 8:30 AM',
        typicalFoods: [
          'Gallo Pinto (black beans and rice seasoned with onions, peppers, and Salsa Lizano)',
          'Huevos revueltos o fritos (eggs)',
          'Maduro frito (fried sweet plantains)',
          'Queso Turrialba (mild fresh white cheese)',
          'Café chorreado (drip coffee brewed through cloth bag filter)',
        ],
        culturalImportance:
          'The national morning ritual. Eating Gallo Pinto is so foundational to Costa Rican identity that locals say "más tico que el gallo pinto" (more Costa Rican than gallo pinto).',
      },
      {
        mealName: 'Mid-Morning Coffee & Snack',
        timing: '10:00 AM – 11:00 AM',
        typicalFoods: ['Café con leche', 'Pan casero or Empanada de queso'],
        culturalImportance:
          'Quick pause to enjoy the country’s world-renowned Tarrazú or Central Valley highland coffee.',
      },
      {
        mealName: 'Lunch',
        timing: '12:00 PM – 2:00 PM',
        typicalFoods: [
          'Casado (the quintessential plate: rice, black beans, fried plantains, cabbage salad, picadillo vegetable hash, and choice of grilled chicken, beef, or fish)',
          'Natural juice (Refresco natural made with fresh passion fruit, guanabana, or blackberry)',
        ],
        culturalImportance:
          'The primary midday meal. Local sodas fill up with retirees, government workers, and farmers.',
      },
      {
        mealName: 'Afternoon Snack / Merienda',
        timing: '4:00 PM – 5:30 PM',
        typicalFoods: ['Chorreadas (sweet corn pancakes with sour cream / natilla)', 'Café chorreado'],
        culturalImportance:
          'Known as "el café de la tarde", a cherished afternoon chat with family as afternoon rains roll in.',
      },
      {
        mealName: 'Dinner',
        timing: '7:00 PM – 9:00 PM',
        typicalFoods: [
          'Olla de Carne (hearty beef and root vegetable soup with yucca and chayote)',
          'Sopa Negra (black bean soup with poached egg)',
          'Lighter evening Casado or ceviche',
        ],
        culturalImportance:
          'Calm, family-focused dinner at home or at local sodas, often finished with chamomile tea or coffee.',
      },
    ],
    nationalDishes: [
      {
        name: 'Gallo Pinto',
        localName: 'Gallo Pinto Tradicional',
        category: 'Signature Main',
        description:
          'Pre-cooked rice and black beans stir-fried together until speckled ("spotted rooster"), seasoned with finely diced onions, sweet peppers, cilantro, and generous dashes of sweet-tangy Salsa Lizano, served with fried eggs, sweet plantains, and sour cream (natilla).',
        traditionOrHistory:
          'A centuries-old breakfast staple originating in the Central Valley, perfected to make delicious use of the previous evening’s leftover beans and rice.',
        flavorProfile: 'Savory, slightly sweet and herbaceous with tangy Salsa Lizano notes and creamy bean texture.',
        vegetarianFriendly: true,
        typicalCostUSD: 5.5,
        typicalCostLocalCurrency: '₡3,000 – ₡3,500 CRC',
        bestAuthenticPlaces: [
          'Soda Tapia (La Sabana, San José)',
          'Mercado Central Soda Stalls (San José)',
          'Soda La Hormiga (Alajuela / Central Valley)',
        ],
      },
      {
        name: 'Casado Típico',
        localName: 'Casado con Pescado / Pollo / Vegetariano',
        category: 'Signature Main',
        description:
          'The ultimate balanced meal plate: white rice, simmered black beans, sweet caramelized plantains, crisp cabbage and tomato salad (ensalada de repollo), picadillo (diced chayote squash or potatoes), and your choice of grilled fish, chicken breast, or grilled white cheese.',
        traditionOrHistory:
          'Named "casado" (married man) because wives traditionally prepared these colorful, multi-compartment balanced lunches for their husbands working in the fields.',
        flavorProfile: 'Homestyle, wholesome, balanced, savory beans with sweet plantain contrast.',
        vegetarianFriendly: true,
        vegetarianAlternative: 'Casado Vegetariano (features grilled queso Turrialba, extra avocado, and seasonal sautéed vegetables).',
        typicalCostUSD: 7.5,
        typicalCostLocalCurrency: '₡4,000 – ₡5,000 CRC',
        bestAuthenticPlaces: [
          'Soda Tala (Mercado Central, San José)',
          'Soda Viquez (La Fortuna / Arenal)',
          'Restaurante Silvestre (Barrio Amón, San José - elevated version)',
        ],
      },
      {
        name: 'Ceviche Tico',
        localName: 'Ceviche de Corvina',
        category: 'Seafood Delicacy',
        description:
          'Fresh coastal sea bass (corvina) diced finely and cured in fresh lime juice with minced red onions, sweet peppers, and fresh cilantro, served chilled with soda crackers (galletas soda) and plantain chips (patacones).',
        traditionOrHistory:
          'Unlike Peruvian ceviche which cures in minutes, Tico ceviche marinates longer in the refrigerator, creating a tender, zesty seafood staple served in coastal beach towns.',
        flavorProfile: 'Clean, citrusy lime bite, tender sea bass, crisp onion crunch.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Ceviche de Palmito (made with fresh tender hearts of palm instead of fish).',
        typicalCostUSD: 8.0,
        typicalCostLocalCurrency: '₡4,500 – ₡5,500 CRC',
        bestAuthenticPlaces: [
          'Mercado Central Fish Stalls (San José)',
          'Marisquería El Barco (Puntarenas)',
          'Soda Nicole (Manuel Antonio / Quepos)',
        ],
      },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Very Easy',
      veganRating: 'Very Easy',
      glutenFreeRating: 'Very High Awareness',
      summary:
        'Costa Rica is one of the easiest Latin American destinations for vegetarians and vegans. The standard Casado is readily converted into a vegetarian feast with fried plantains, avocado, black beans, rice, and fresh cheese. Hearts of palm (palmito), papayas, mangoes, and yucca are locally grown and abundant.',
      hiddenNonVegIngredients: [
        'Chicken stock cubes (Consomé de pollo) occasionally added to rice or bean cooking liquid in commercial kitchens',
        'Lard is very rare in Costa Rica (vegetable oil is standard), but always verify in small rural sodas',
      ],
      helpfulLocalPhrases: [
        {
          phrase: 'Soy vegetariano / vegetariana.',
          english: 'I am vegetarian (male / female).',
          phonetic: 'soy veh-heh-tah-RYAH-noh / nah',
        },
        {
          phrase: 'Un Casado vegetariano con aguacate, por favor.',
          english: 'A vegetarian casado with avocado, please.',
          phonetic: 'oon kah-SAH-doh veh-heh-tah-RYAH-noh kohn ah-gwah-KAH-teh',
        },
        {
          phrase: '¿Los frijoles tienen caldo de carne?',
          english: 'Do the beans have meat broth?',
          phonetic: 'lohs free-HOH-lehs TYEH-nehn KAHL-doh deh KAHR-neh?',
        },
      ],
      stapleVegDishes: [
        'Casado Vegetariano con huevo o queso frito',
        'Ceviche de Palmito (hearts of palm ceviche)',
        'Gallo Pinto con aguacate y maduros',
        'Picadillo de Chayote con maíz',
        'Patacones con frijoles molidos y guacamole (smashed green plantains with mashed beans)',
      ],
    },
    expatHurdles: [
      {
        title: 'Mild Palate & Lack of Native Spicy Heat',
        category: 'Spice & Palate Adaptation',
        description:
          'Many North American expats anticipate spicy Mexican-style salsas in Costa Rica and are disappointed to find local food virtually heat-free.',
        workaroundTip:
          'Every soda table features "Chileras"—glass jars of pickled onions, carrots, and spicy habanero or panama chilies in vinegar. Spoon the chilera vinegar over your casado to add heat.',
      },
      {
        title: 'The Mandatory 23% Tip & Tax Addition ("10% + 13%")',
        category: 'Payment & Tipping',
        description:
          'Sit-down restaurant menu prices in Costa Rica often do not include the 13% VAT (IVA) and mandatory 10% service tip ("servicio").',
        workaroundTip:
          'Check if the menu states "Impuestos incluidos" (taxes included). If not, your final check will be 23% higher than the printed menu items. You do not need to leave additional tip beyond the 10% already on the bill.',
      },
      {
        title: 'High Supermarket Prices on Imported Brands',
        category: 'Payment & Tipping',
        description:
          'Imported North American groceries (cereals, peanut butter, cheeses, wine) carry heavy import tariffs and can cost double US prices at Auto Mercado.',
        workaroundTip:
          'Buy fresh produce, dairy, and coffee at weekly farmers markets ("Ferias del Agricultor") on Saturday mornings for enormous savings and peak organic freshness.',
      },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 4.5,
      casualRestaurantMealUSD: 9.0,
      midRangeDinnerForTwoUSD: 36.0,
      highEndFineDiningUSD: 80.0,
      localBeerOrWineGlassUSD: 2.8,
      specialtyCoffeeUSD: 2.5,
      groceriesVsDiningOutVerdict:
        'Local sodas are affordable ($6–$8 per huge meal), but high-end tourist restaurants can quickly reach US/European prices. Shopping at local ferias and eating at neighbourhood sodas keeps expat food budgets very low.',
      waterSafety: 'Safe in Major Cities / Filter Preferred',
      waterDetails:
        'Tap water is completely safe to drink in the Greater San José Metropolitan Area (GAM), Central Valley (Heredia, Alajuela, Escazú), and Monteverde. In rural coastal beach areas (Guanacaste, Limón), many expats use filtered or bottled water due to seasonal salinity and local pipe infrastructure.',
      eatingOutHygieneScore: 92,
      hygieneGuidance:
        'Costa Rica has the highest health and environmental standards in Central America. Sodas and restaurants are rigorously inspected by the Ministry of Health (Ministerio de Salud).',
      streetFoodSafetyTips: [
        'Local fruit stands and cevicherías along the coast are safe; ensure ceviche is kept on clean ice.',
        'Drink freshly blended "refrescos naturales en agua" with complete confidence across Central Valley sodas.',
      ],
      produceWashingAdvice:
        'Standard tap water rinsing is all that is required for fruits and vegetables from weekly farmers ferias.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview:
        'Every town hosts a vibrant weekend "Feria del Agricultor" where farmers sell fresh pineapples, watermelons, papayas, avocados, and fresh cheeses at 70% less than supermarket prices.',
      supermarketChains: ['Auto Mercado (high-end expat import paradise)', 'Mas x Menos', 'Maxi Palí (budget owned by Walmart)', 'Mega Super'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  },

  italy: {
    countryId: 'italy',
    countryName: 'Italy',
    cuisineHeadline: 'Hyper-Local Trattorias, Al Dente Pasta, Sacred Espresso Codes & Sun-Ripened Produce',
    culinaryTraditionsOverview:
      'Italian gastronomy is not a single national cuisine, but an extraordinary mosaic of 20 distinct regional micro-cuisines deeply bound to geography, seasonality, and centuries of tradition. Cooking is driven by supreme ingredient purity—few dishes contain more than four or five ingredients. Dining is a multi-course cultural ceremony consisting of Antipasto, Primo (pasta/risotto), Secondo (meat/fish) with Contorno (vegetable side), and Dolce, finished with Caffè and Amaro digestivo.',
    routines: [
      {
        mealName: 'Breakfast',
        timing: '7:30 AM – 9:30 AM',
        typicalFoods: ['Cappuccino or Espresso', 'Cornetto (warm Italian croissant filled with crema, jam, or pistachio)'],
        culturalImportance:
          'Eaten standing up at the neighbourhood bar counter ("al banco") in 5 minutes. Cappuccino is strictly a morning beverage.',
      },
      {
        mealName: 'Mid-Morning Coffee & Snack',
        timing: '10:30 AM – 11:30 AM',
        typicalFoods: ['Un caffè (single espresso)', 'Tramezzino or small focaccia slice'],
        culturalImportance:
          'Quick 2-minute counter pause to reset before the midday work stretch.',
      },
      {
        mealName: 'Lunch',
        timing: '12:45 PM – 2:30 PM',
        typicalFoods: [
          'Primo piatto: Pasta al dente (Carbonara, Cacio e Pepe, Trofie al Pesto) or Risotto',
          'Secondo: Tagliata di manzo or Orata al forno',
          'Contorno: Insalata mista or Cicoria ripassata',
          'Acqua frizzante and quartino di vino della casa',
        ],
        culturalImportance:
          'The traditional main meal. Even with modern schedules, Italians prioritize a warm, sit-down lunch break.',
      },
      {
        mealName: 'Afternoon Snack / Merienda',
        timing: '6:30 PM – 8:30 PM',
        typicalFoods: ['Aperitivo: Aperol Spritz, Negroni, or glass of Prosecco served with olives, potato crisps, and mini-pizzas'],
        culturalImportance:
          'The sacred Aperitivo hour. Piazzas come alive as locals socialize outdoors before late dinner.',
      },
      {
        mealName: 'Dinner',
        timing: '8:30 PM – 10:30 PM',
        typicalFoods: [
          'Pizza Napoletana or Roman thin-crust pizza (weekend favorite)',
          'Shared antipasti plates, pasta, or grilled seafood',
          'Dolce: Tiramisù or Panna Cotta, finished with Espresso and Limoncello / Amaro',
        ],
        culturalImportance:
          'Unrushed, passionate conversations stretching across 2 hours under piazza canopies or vaulted brick trattorias.',
      },
    ],
    nationalDishes: [
      {
        name: 'Pasta Carbonara / Cacio e Pepe',
        localName: 'Pasta alla Carbonara (Roma)',
        category: 'Signature Main',
        description:
          'Spaghetti or rigatoni tossed al dente with crispy cured pork jowl (guanciale), raw pasture-raised egg yolks, freshly grated Pecorino Romano cheese, and abundant cracked black pepper, emulsified into a creamy glossy sauce purely with starchy pasta water—never cream or peas.',
        traditionOrHistory:
          'Born in post-WWII Rome, celebrated worldwide for achieving pure silky decadence without a single drop of heavy cream.',
        flavorProfile: 'Rich, creamy egg yolk emulsion, salty-sharp Pecorino bite, crispy savory pork jowl, spicy pepper warmth.',
        vegetarianFriendly: false,
        vegetarianAlternative: 'Ask whether the cheese uses animal rennet. Pasta with tomato, basil and olive oil is another option when prepared without meat stock.',
        typicalCostUSD: 14,
        typicalCostLocalCurrency: '€13.00',
        bestAuthenticPlaces: [
          'Da Enzo al 29 (Trastevere, Rome)',
          'Roscioli Salumeria con Cucina (Rome)',
          'Trattoria Da Felice a Testaccio (Rome)',
        ],
      },
      {
        name: 'Pizza Napoletana Verace',
        localName: 'Pizza Margherita S.T.G. (Napoli)',
        category: 'Signature Main',
        description:
          'Wood-fired pizza crafted from slow-fermented dough blistered at 485°C (900°F) for 60 to 90 seconds, topped with San Marzano tomatoes, fresh Buffalo Mozzarella (Mozzarella di Bufala Campana), fresh basil leaves, and a spiral of extra virgin olive oil.',
        traditionOrHistory:
          'Recognized by UNESCO. Created in 1889 by Neapolitan pizzaiolo Raffaele Esposito to honor Queen Margherita of Savoy, mirroring the red, white, and green Italian tricolor.',
        flavorProfile: 'Puffy, pillowy charred crust (cornicione), sweet tangy tomato, milky melting mozzarella, fragrant fresh basil.',
        vegetarianFriendly: true,
        typicalCostUSD: 8.5,
        typicalCostLocalCurrency: '€8.00',
        bestAuthenticPlaces: [
          "L'Antica Pizzeria da Michele (Via Cesare Sersale, Naples)",
          'Pizzeria Gino Sorbillo (Via dei Tribunali, Naples)',
          '50 Kalò di Ciro Salvo (Naples & Rome)',
        ],
      },
      {
        name: 'Bistecca alla Fiorentina',
        localName: 'Bistecca alla Fiorentina',
        category: 'Signature Main',
        description:
          'Massive thick-cut T-bone steak from ancient white Chianina cattle, grilled over glowing oak and chestnut charcoal coals, seasoned solely with sea salt, olive oil, and rosemary, served strictly rare (al sangue).',
        traditionOrHistory:
          'Tuscan Renaissance masterwork celebrating the Chianina breed raised in the Val di Chiana since Etruscan times.',
        flavorProfile: 'Charred smoky crust, intensely juicy tender beef, pure mineral richness.',
        vegetarianFriendly: false,
        typicalCostUSD: 48,
        typicalCostLocalCurrency: '€45.00 / kg',
        bestAuthenticPlaces: [
          'Trattoria Mario (San Lorenzo, Florence)',
          'Buca Lapi (Florence)',
          'Antica Macelleria Cecchini (Panzano in Chianti)',
        ],
      },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Effortless & Abundant',
      veganRating: 'Very Easy',
      glutenFreeRating: 'Very High Awareness',
      summary:
        'Italy is arguably the world’s easiest country for vegetarians and gluten-free diners. Traditional Italian cooking is anchored in legumes, vegetables, cheeses, and grains. The Italian Celiac Association (AIC) has made Italy one of the most gluten-free conscious countries in Europe, with certified gluten-free pizzerias and pasta available nationwide.',
      hiddenNonVegIngredients: [
        'Traditional Parmigiano-Reggiano and Pecorino Romano use animal rennet (caglio animale)',
        'Guanciale or pancetta frequently mixed into bean dishes (Pasta e Fagioli)',
        'Anchovies (alici/acciughe) dissolved into vegetable sauces in southern Italy',
      ],
      helpfulLocalPhrases: [
        {
          phrase: 'Sono vegetariano / vegetariana.',
          english: 'I am vegetarian (male / female).',
          phonetic: 'SOH-noh veh-zheh-tah-RYAH-noh / nah',
        },
        {
          phrase: 'Senza carne né pesce, per favore.',
          english: 'Without meat or fish, please.',
          phonetic: 'SEHN-tsah KAHR-neh neh PEH-sheh, pehr fah-VOH-reh',
        },
        {
          phrase: 'Ha opzioni senza glutine?',
          english: 'Do you have gluten-free options?',
          phonetic: 'ah ohp-TSYOH-nee SEHN-tsah GLOO-tee-neh?',
        },
      ],
      stapleVegDishes: [
        'Pasta Cacio e Pepe / Pasta al Pomodoro fresco',
        'Melanzane alla Parmigiana (baked eggplant with mozzarella & tomato)',
        'Pizza Margherita con Mozzarella di Bufala',
        'Caprese (fresh buffalo mozzarella, ripe tomatoes, basil & olive oil)',
        'Ribollita Toscana (vegetable, bean, and crusty bread stew)',
      ],
    },
    expatHurdles: [
      {
        title: 'The Coffee Etiquette Rules',
        category: 'Ordering & Etiquette',
        description:
          'Ordering a Cappuccino after 11:00 AM or after a meal is met with shock, as Italians believe hot milk disrupts digestion after savory food.',
        workaroundTip:
          'Drink Cappuccino only before 11:00 AM with breakfast. After lunch or dinner, order "Un caffè" (single espresso) or "Caffè macchiato" (espresso with a drop of warm milk).',
      },
      {
        title: 'The "Coperto" Cover Charge on the Bill',
        category: 'Payment & Tipping',
        description:
          'Almost every sit-down restaurant adds a legal "Coperto" charge (€2 to €4 per person) covering bread, tablecloth, and cutlery service.',
        workaroundTip:
          'This is statutory and completely normal. Because of the coperto and fair wages, tipping in Italy is strictly discretionary (leaving €1–€2 in coins for great service is ample).',
      },
      {
        title: 'Zero Modifications to Menu Dishes',
        category: 'Ordering & Etiquette',
        description:
          'Asking an Italian chef to substitute ingredients in a classic pasta or pizza is considered disrespectful to culinary balance.',
        workaroundTip:
          'Trust the chef’s regional recipe. If you have medical dietary restrictions, inform the server before ordering ("Ho un’allergia a...").',
      },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 6.5,
      casualRestaurantMealUSD: 16.0,
      midRangeDinnerForTwoUSD: 52.0,
      highEndFineDiningUSD: 125.0,
      localBeerOrWineGlassUSD: 3.5,
      specialtyCoffeeUSD: 1.4,
      groceriesVsDiningOutVerdict:
        'Italian supermarket and fresh market produce (tomatoes, cheeses, cold cuts) is remarkably inexpensive and peerless in quality. Many expat retirees cook lunch at home and head out for aperitivo and trattoria dinners.',
      waterSafety: 'Generally Safe from Tap',
      waterDetails:
        'Use designated drinking fountains and check local water advisories. Avoid outlets marked acqua non potabile.',
      eatingOutHygieneScore: 96,
      hygieneGuidance:
        'Food hygiene standards are strictly enforced under EU regulations and the Italian NAS food inspection bureau.',
      streetFoodSafetyTips: [
        'Street pizza al taglio (pizza by the slice) and paninoteche are exceptionally fresh and safe.',
        'Gelato rule of thumb: Avoid neon-colored piled-high fluffy gelato; look for natural muted colors kept in metal tubs with lids (pozzetti).',
      ],
      produceWashingAdvice:
        'Standard tap water rinsing is all that is required for fresh produce purchased at local mercati rionali.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview:
        'Open-air neighborhood markets (Mercato Rionale) operate every morning Monday to Saturday in every Italian town, offering hyper-local seasonal produce, fresh mozzarella di bufala, and cured prosciutto.',
      supermarketChains: ['Conad', 'Coop', 'Esselunga (celebrated for premium quality)', 'Carrefour', 'Eurospin (discount)'],
      importedWesternGoodsAvailability: 'Available in Specialty Expat Delis',
    },
  },
  vietnam: {
    countryId: 'vietnam',
    countryName: 'Vietnam',
    cuisineHeadline: 'Fresh Herbs, Clear Broths & Regional Street-Food Classics',
    culinaryTraditionsOverview: 'Vietnamese cuisine balances sweet, sour, salty, and umami flavors using fresh herbs, rice noodles, fish sauce, and minimal oil across distinct northern, central, and southern regional styles.',
    routines: [
      { mealName: 'Breakfast', timing: '6:30 AM – 8:30 AM', typicalFoods: ['Phở or bún riêu noodle soup', 'Bánh mì', 'Iced coffee (cà phê sữa đá)'], culturalImportance: 'Early hot noodle soups and street coffee launch the day.' },
      { mealName: 'Lunch', timing: '11:30 AM – 1:00 PM', typicalFoods: ['Cơm tấm or rice plates with grilled meat and vegetables', 'Clear soup'], culturalImportance: 'Shared family-style or quick neighborhood rice lunches.' },
      { mealName: 'Dinner', timing: '6:00 PM – 8:30 PM', typicalFoods: ['Bún chả, stir-fried greens, grilled seafood, and rice'], culturalImportance: 'Casual social meals with multiple shared dishes.' },
    ],
    nationalDishes: [
      { name: 'Pho', localName: 'Phở', category: 'Soup / Stew', description: 'Aromatic rice noodle soup in a slow-simmered beef or chicken bone broth finished with fresh herbs, lime, and chili.', traditionOrHistory: 'Originated in northern Vietnam in the early 20th century before spreading nationwide.', flavorProfile: 'Savory, fragrant, lightly spiced with star anise and cinnamon.', vegetarianFriendly: false, vegetarianAlternative: 'Phở chay (mushroom and vegetable broth).', typicalCostUSD: 2.5, typicalCostLocalCurrency: '60,000 VND (about US$2.50, Dec 2026)', bestAuthenticPlaces: ['Old Quarter Hanoi', 'Local neighborhood stalls in HCMC and Da Nang'] },
      { name: 'Banh Mi', localName: 'Bánh mì', category: 'Street Food / Snack', description: 'Crisp airy baguette filled with pâté, cured or grilled meats, pickled daikon and carrot, cucumber, cilantro, and chili.', traditionOrHistory: 'Vietnamese adaptation of the French baguette introduced during the colonial period.', flavorProfile: 'Crunchy, tangy, savory, and herbaceous.', vegetarianFriendly: false, vegetarianAlternative: 'Bánh mì chay (tofu, egg, or mushroom).', typicalCostUSD: 1.5, typicalCostLocalCurrency: '35,000 VND (about US$1.50, Dec 2026)', bestAuthenticPlaces: ['Hoi An street carts', 'Neighborhood bakeries nationwide'] },
      { name: 'Bun Cha', localName: 'Bún chả', category: 'Signature Main', description: 'Charcoal-grilled pork patties and belly served in a warm sweet-savory dipping broth with rice vermicelli and fresh herbs.', traditionOrHistory: 'A classic northern Vietnamese lunch dish closely associated with Hanoi.', flavorProfile: 'Smoky, bright, sweet-sour, and fresh.', vegetarianFriendly: false, vegetarianAlternative: 'Bún đậu or tofu-based noodle bowls.', typicalCostUSD: 2.5, typicalCostLocalCurrency: '60,000 VND (about US$2.50, Dec 2026)', bestAuthenticPlaces: ['Hanoi Old Quarter', 'Da Nang specialty eateries'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Moderate / Common Substitutes',
      summary: 'Buddhist vegetarian eateries (quán chay) are widespread in major cities, though standard broths and sauces frequently use fish sauce (nước mắm) or shrimp paste.',
      hiddenNonVegIngredients: ['Fish sauce (nước mắm)', 'Shrimp paste (mắm tôm)', 'Bone-based broths'],
      helpfulLocalPhrases: [
        { phrase: 'Tôi ăn chay.', english: 'I am vegetarian.' },
        { phrase: 'Không nước mắm.', english: 'No fish sauce, please.' },
      ],
      stapleVegDishes: ['Phở chay', 'Gỏi cuốn chay (fresh tofu spring rolls)', 'Cơm chay (vegetarian rice plate)'],
    },
    expatHurdles: [
      { title: 'Fish Sauce in Standard Dishes', category: 'Hidden Ingredients / Allergens', description: 'Even vegetable stir-fries may be seasoned with fish sauce or oyster sauce.', workaroundTip: 'Ask for soy sauce (nước tương) or visit dedicated quán chay restaurants.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.0, casualRestaurantMealUSD: 4.5, midRangeDinnerForTwoUSD: 22.0, highEndFineDiningUSD: 60.0, localBeerOrWineGlassUSD: 1.5, specialtyCoffeeUSD: 1.8,
      groceriesVsDiningOutVerdict: 'Neighborhood eateries and local markets offer low everyday food costs.',
      waterSafety: 'Bottled or Filtered Only', waterDetails: 'Use bottled or filtered water for drinking and brushing teeth where local piping is older.',
      eatingOutHygieneScore: 76, hygieneGuidance: 'Choose busy stalls with high turnover and freshly cooked hot dishes.',
      streetFoodSafetyTips: ['Favor vendors serving steaming hot broth and fresh-grilled items.', 'Check that ice comes from sealed factory cylinders.'],
      produceWashingAdvice: 'Wash raw produce with filtered or bottled water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Early-morning wet markets supply fresh herbs, tropical fruit, rice noodles, and seafood.',
      supermarketChains: ['WinMart', 'Co.opmart', 'Lotte Mart', 'GO! (Big C)'],
      importedWesternGoodsAvailability: 'Available in Specialty Expat Delis',
    },
  },

  malaysia: {
    countryId: 'malaysia',
    countryName: 'Malaysia',
    cuisineHeadline: 'Malay, Chinese & Indian Hawker Traditions Under One Roof',
    culinaryTraditionsOverview: 'Malaysia blends Malay spice pastes, Chinese wok techniques, and South Indian curries across bustling hawker centers, kopitiams, and mamak stalls.',
    routines: [
      { mealName: 'Breakfast', timing: '7:00 AM – 9:30 AM', typicalFoods: ['Nasi lemak', 'Roti canai with dhal', 'Kaya toast and kopi'], culturalImportance: 'Daily morning gatherings at kopitiams and mamak stalls.' },
      { mealName: 'Lunch', timing: '12:00 PM – 2:00 PM', typicalFoods: ['Mixed economy rice (chap fan)', 'Noodle soups', 'Nasi campur'], culturalImportance: 'Quick, affordable hawker-center meals.' },
      { mealName: 'Dinner', timing: '6:30 PM – 9:30 PM', typicalFoods: ['Char kway teow', 'Satay', 'Claypot rice or banana leaf rice'], culturalImportance: 'Social evening dining at open-air food courts.' },
    ],
    nationalDishes: [
      { name: 'Nasi Lemak', localName: 'Nasi lemak', category: 'Signature Main', description: 'Coconut-milk steamed rice served with spicy sambal, crispy anchovies, roasted peanuts, cucumber, and egg.', traditionOrHistory: 'Widely considered Malaysia’s national dish, eaten across all communities.', flavorProfile: 'Rich, fragrant, spicy, and savory.', vegetarianFriendly: false, vegetarianAlternative: 'Request vegetarian sambal without anchovies or shrimp paste (belacan).', typicalCostUSD: 2.89, typicalCostLocalCurrency: 'RM10 (about US$2.20, Dec 2026)', bestAuthenticPlaces: ['Kuala Lumpur kopitiams', 'Penang morning stalls'] },
      { name: 'Char Kway Teow', localName: 'Char kway teow', category: 'Street Food / Snack', description: 'Flat rice noodles stir-fried over high heat with soy sauce, chili, bean sprouts, chives, egg, and shrimp or cockles.', traditionOrHistory: 'Signature Penang hawker dish popularized by coastal Hokkien and Teochew cooks.', flavorProfile: 'Smoky (wok hei), savory, and lightly spicy.', vegetarianFriendly: false, vegetarianAlternative: 'Ask hawkers for egg-and-tofu vegetarian stir-fry.', typicalCostUSD: 3.37, typicalCostLocalCurrency: 'RM12 (about US$2.80, Dec 2026)', bestAuthenticPlaces: ['George Town hawker centers in Penang'] },
      { name: 'Roti Canai', localName: 'Roti canai', category: 'Street Food / Snack', description: 'Flaky pan-griddled flatbread served crisp and warm with lentil dhal and spicy curry dipping sauces.', traditionOrHistory: 'Brought by South Indian communities and adopted nationwide as a 24-hour staple.', flavorProfile: 'Buttery, flaky, savory, and comforting.', vegetarianFriendly: true, typicalCostUSD: 2.16, typicalCostLocalCurrency: 'RM4.50 (about US$1.00, Dec 2026)', bestAuthenticPlaces: ['Mamak restaurants across KL, Penang, and Johor'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Very Easy',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Moderate / Common Substitutes',
      summary: 'South Indian banana-leaf restaurants and Buddhist Chinese vegetarian stalls make vegetarian eating straightforward across major cities.',
      hiddenNonVegIngredients: ['Belacan (fermented shrimp paste)', 'Dried anchovies (ikan bilis) in stocks and sambal'],
      helpfulLocalPhrases: [
        { phrase: 'Saya vegetarian.', english: 'I am vegetarian.' },
        { phrase: 'Tiada belacan, terima kasih.', english: 'No shrimp paste, thank you.' },
      ],
      stapleVegDishes: ['Roti canai with dhal', 'Thosai', 'Vegetarian economy rice'],
    },
    expatHurdles: [
      { title: 'Pork & Halal Distinctions', category: 'Ordering & Etiquette', description: 'Malay and mamak eateries are halal and do not serve pork or alcohol, while Chinese kopitiams operate separately.', workaroundTip: 'Check signage before ordering or asking for alcohol.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.89, casualRestaurantMealUSD: 7.21, midRangeDinnerForTwoUSD: 33.66, highEndFineDiningUSD: 86.56, localBeerOrWineGlassUSD: 5.77, specialtyCoffeeUSD: 3.13,
      groceriesVsDiningOutVerdict: 'Hawker centers are often comparable in cost to cooking at home for solo residents.',
      waterSafety: 'Safe in Major Cities / Filter Preferred', waterDetails: 'Municipal water is treated, though most residents boil or use home water filters for drinking.',
      eatingOutHygieneScore: 84, hygieneGuidance: 'Look for clean food courts with posted local council hygiene grades.',
      streetFoodSafetyTips: ['Pick high-turnover hawker stalls.', 'Watch that dishes are cooked hot to order.'],
      produceWashingAdvice: 'Wash fresh produce with filtered water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Pasar pagi (morning markets) and pasar malam (night markets) sell local fruit, vegetables, and fresh seafood.',
      supermarketChains: ['Jaya Grocer', 'Village Grocer', 'Lotus’s', 'AEON'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  },

  philippines: {
    countryId: 'philippines',
    countryName: 'Philippines',
    cuisineHeadline: 'Savory, Tangy & Comfort-Driven Island Home Cooking',
    culinaryTraditionsOverview: 'Filipino cuisine combines Austronesian techniques with Spanish, Chinese, and American influences, built around vinegar, garlic, soy sauce, citrus, and slow braises.',
    routines: [
      { mealName: 'Breakfast', timing: '6:30 AM – 8:30 AM', typicalFoods: ['Silog plates (garlic fried rice, egg, and protein)', 'Pandesal bread rolls'], culturalImportance: 'Hearty savory breakfasts centered on rice.' },
      { mealName: 'Lunch', timing: '12:00 PM – 1:30 PM', typicalFoods: ['Carinderia stews with steamed rice'], culturalImportance: 'Main midday meal with shared viands (ulam).' },
      { mealName: 'Afternoon Snack / Merienda', timing: '3:00 PM – 5:00 PM', typicalFoods: ['Pancit noodles', 'Kakanin rice cakes', 'Halo-halo'], culturalImportance: 'Widely observed afternoon snack break.' },
      { mealName: 'Dinner', timing: '6:30 PM – 8:30 PM', typicalFoods: ['Grilled seafood, adobo, or sinigang with rice'], culturalImportance: 'Family-style shared table.' },
    ],
    nationalDishes: [
      { name: 'Adobo', localName: 'Adobong manok / baboy', category: 'Signature Main', description: 'Chicken or pork braised in vinegar, soy sauce, crushed garlic, bay leaves, and whole black peppercorns.', traditionOrHistory: 'Traditional preservation cooking method perfected across the archipelago.', flavorProfile: 'Tangy, savory, garlicky, and deeply comforting.', vegetarianFriendly: false, vegetarianAlternative: 'Adobong sitaw (string beans) or mushroom/tofu adobo.', typicalCostUSD: 3.0, typicalCostLocalCurrency: '₱175 (about US$3.00, Dec 2026)', bestAuthenticPlaces: ['Local carinderias', 'Traditional Filipino restaurants nationwide'] },
      { name: 'Sinigang', localName: 'Sinigang', category: 'Soup / Stew', description: 'Sour broth soup traditionally soured with tamarind (sampalok), simmered with vegetables and pork, shrimp, or fish.', traditionOrHistory: 'Beloved everyday home-cooked soup valued for its refreshing tang in warm weather.', flavorProfile: 'Bright, sour, savory, and aromatic.', vegetarianFriendly: false, vegetarianAlternative: 'Vegetable sinigang without shrimp paste or meat stock.', typicalCostUSD: 3.5, typicalCostLocalCurrency: '₱205 (about US$3.50, Dec 2026)', bestAuthenticPlaces: ['Family-style Filipino eateries in Manila, Cebu, and Dumaguete'] },
      { name: 'Pancit Canton / Bihon', localName: 'Pancit', category: 'Signature Main', description: 'Stir-fried wheat or rice noodles tossed with cabbage, carrots, celery, soy sauce, calamansi citrus, and sliced meat or shrimp.', traditionOrHistory: 'Adopted from Chinese traders and served at celebrations to symbolize long life.', flavorProfile: 'Savory, citrusy, and lightly peppered.', vegetarianFriendly: false, vegetarianAlternative: 'Request meat-free vegetable pancit.', typicalCostUSD: 2.5, typicalCostLocalCurrency: '₱145 (about US$2.50, Dec 2026)', bestAuthenticPlaces: ['Neighborhood eateries and bakeries nationwide'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Limited Outside Major Cities',
      summary: 'Traditional dishes lean heavily on pork, chicken, seafood, and shrimp paste (bagoong), though Manila, Cebu, and Siargao offer growing plant-based cafes.',
      hiddenNonVegIngredients: ['Bagoong (fermented shrimp paste)', 'Patis (fish sauce)', 'Pork broth'],
      helpfulLocalPhrases: [
        { phrase: 'Walang karne at seafood, pakiusap.', english: 'No meat or seafood, please.' },
      ],
      stapleVegDishes: ['Adobong sitaw', 'Ensaladang talong (grilled eggplant salad)', 'Vegetable chop suey'],
    },
    expatHurdles: [
      { title: 'Sweeter Seasoning Profile', category: 'Spice & Palate Adaptation', description: 'Certain sauces, spaghetti, and breads tend to be sweeter than Western equivalents.', workaroundTip: 'Ask for unsweetened options or check menus when ordering pasta and sauces.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.5, casualRestaurantMealUSD: 5.5, midRangeDinnerForTwoUSD: 26.0, highEndFineDiningUSD: 70.0, localBeerOrWineGlassUSD: 1.8, specialtyCoffeeUSD: 2.8,
      groceriesVsDiningOutVerdict: 'Local carinderias are inexpensive; imported Western groceries cost noticeably more in supermarkets.',
      waterSafety: 'Bottled or Filtered Only', waterDetails: 'Drink bottled or purified refill-station water across the Philippines; avoid tap water for drinking.',
      eatingOutHygieneScore: 76, hygieneGuidance: 'Use purified drinking water and eat at busy, well-kept restaurants.',
      streetFoodSafetyTips: ['Choose freshly cooked hot foods over items sitting at ambient temperature.'],
      produceWashingAdvice: 'Rinse raw produce in purified or filtered water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Public markets (palengke) supply fresh fish, tropical fruit, rice, and local greens.',
      supermarketChains: ['SM Supermarket', 'Robinsons Supermarket', 'Landers', 'S&R Membership Shopping'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  },

  indonesia: {
    countryId: 'indonesia',
    countryName: 'Indonesia',
    cuisineHeadline: 'Aromatic Spice Pastes, Warung Plates & Island Classics',
    culinaryTraditionsOverview: 'Indonesian cuisine varies widely by island, uniting steamed rice with aromatic sambals, coconut milk curries, grilled satay, and neighborhood warung dishes.',
    routines: [
      { mealName: 'Breakfast', timing: '7:00 AM – 9:00 AM', typicalFoods: ['Nasi goreng', 'Bubur ayam', 'Tropical fruit and Bali coffee'], culturalImportance: 'Warm rice or porridge dishes before the midday heat.' },
      { mealName: 'Lunch', timing: '12:00 PM – 2:00 PM', typicalFoods: ['Nasi campur at local warungs'], culturalImportance: 'Main meal featuring rice paired with small sides.' },
      { mealName: 'Dinner', timing: '6:30 PM – 9:00 PM', typicalFoods: ['Satay, soto, grilled seafood, or Padang dishes'], culturalImportance: 'Shared social meals at night markets and beachfront cafes.' },
    ],
    nationalDishes: [
      { name: 'Nasi Goreng', localName: 'Nasi goreng', category: 'Signature Main', description: 'Wok-fried rice seasoned with sweet soy sauce (kecap manis), garlic, shallots, and chili, typically topped with a fried egg.', traditionOrHistory: 'Everyday staple across Indonesia, served from street carts to hotel restaurants.', flavorProfile: 'Savory, sweet, smoky, and mildly spicy.', vegetarianFriendly: false, vegetarianAlternative: 'Request vegetarian nasi goreng without shrimp paste (terasi).', typicalCostUSD: 2.2, typicalCostLocalCurrency: 'Rp35,000 (about US$2.20, Dec 2026)', bestAuthenticPlaces: ['Local warungs across Bali and Java'] },
      { name: 'Rendang', localName: 'Rendang', category: 'Signature Main', description: 'Slow-braised beef simmered in coconut milk, lemongrass, galangal, turmeric, ginger, and chili until deeply caramelized.', traditionOrHistory: 'Traditional Minangkabau ceremonial dish from West Sumatra.', flavorProfile: 'Rich, intensely spiced, tender, and aromatic.', vegetarianFriendly: false, vegetarianAlternative: 'Jackfruit (nangka) or mushroom rendang.', typicalCostUSD: 3.5, typicalCostLocalCurrency: 'Rp56,000 (about US$3.50, Dec 2026)', bestAuthenticPlaces: ['Rumah Makan Padang restaurants nationwide'] },
      { name: 'Gado-Gado', localName: 'Gado-gado', category: 'Signature Main', description: 'Steamed seasonal vegetables, tofu, tempeh, boiled egg, and rice cake dressed in freshly ground peanut sauce.', traditionOrHistory: 'Classic Javanese and Balinese salad widely served as a light meal.', flavorProfile: 'Nutty, savory, mildly sweet, and bright.', vegetarianFriendly: true, typicalCostUSD: 2.5, typicalCostLocalCurrency: 'Rp40,000 (about US$2.50, Dec 2026)', bestAuthenticPlaces: ['Warungs in Ubud, Sanur, and Jakarta'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Very Easy',
      veganRating: 'Very Easy',
      glutenFreeRating: 'Moderate / Common Substitutes',
      summary: 'Tofu, tempeh, rice, and fresh produce make vegetarian and vegan meals accessible across Bali and major cities.',
      hiddenNonVegIngredients: ['Terasi (shrimp paste) in sambals', 'Fish or chicken stock'],
      helpfulLocalPhrases: [
        { phrase: 'Saya vegetarian, tanpa terasi.', english: 'I am vegetarian, no shrimp paste.' },
      ],
      stapleVegDishes: ['Gado-gado', 'Tempeh goreng', 'Sayur urap'],
    },
    expatHurdles: [
      { title: 'Chili Heat in Sambal', category: 'Spice & Palate Adaptation', description: 'Fresh sambal chili pastes can be significantly spicier than expected.', workaroundTip: 'Ask for sambal on the side ("sambal pisah").' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.0, casualRestaurantMealUSD: 5.0, midRangeDinnerForTwoUSD: 24.0, highEndFineDiningUSD: 70.0, localBeerOrWineGlassUSD: 2.5, specialtyCoffeeUSD: 2.5,
      groceriesVsDiningOutVerdict: 'Eating at local warungs is affordable; Western cafes and imported groceries in tourist areas cost more.',
      waterSafety: 'Bottled or Filtered Only', waterDetails: 'Drink only bottled or filtered water (e.g., Aqua/gallon dispensers); do not drink tap water.',
      eatingOutHygieneScore: 76, hygieneGuidance: 'Choose busy, clean warungs and established restaurants.',
      streetFoodSafetyTips: ['Order freshly cooked hot items.', 'Verify ice is made from purified water (cylinder-shaped cubes with holes).'],
      produceWashingAdvice: 'Wash raw salads and fruit with filtered water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Pasar pagi morning markets offer tropical fruit, spices, tofu, tempeh, and fresh vegetables.',
      supermarketChains: ['Bintang Supermarket', 'Grand Lucky', 'Pepito', 'Transmart'],
      importedWesternGoodsAvailability: 'Available in Specialty Expat Delis',
    },
  },

  cambodia: {
    countryId: 'cambodia',
    countryName: 'Cambodia',
    cuisineHeadline: 'Lemongrass Pastes, River Fish & Delicate Khmer Curries',
    culinaryTraditionsOverview: 'Cambodian (Khmer) cuisine is milder and more herbal than neighboring Thai food, relying on fragrant kroeung spice pastes, palm sugar, lime, and freshwater fish.',
    routines: [
      { mealName: 'Breakfast', timing: '6:30 AM – 8:30 AM', typicalFoods: ['Kuy teav noodle soup', 'Bobor rice porridge', 'Num pang baguette'], culturalImportance: 'Warm soup breakfasts are popular across towns and markets.' },
      { mealName: 'Lunch', timing: '11:30 AM – 1:00 PM', typicalFoods: ['Stir-fries, sour soups, and rice plates'], culturalImportance: 'Relaxed midday break during peak heat.' },
      { mealName: 'Dinner', timing: '6:00 PM – 8:30 PM', typicalFoods: ['Fish amok, lok lak, and grilled vegetables with rice'], culturalImportance: 'Family-style shared dishes.' },
    ],
    nationalDishes: [
      { name: 'Fish Amok', localName: 'Amok trey', category: 'Signature Main', description: 'Freshwater fish gently steamed in coconut milk, kroeung lemongrass paste, and egg inside a banana leaf cup.', traditionOrHistory: 'Traditional festive Khmer dish served across Siem Reap, Phnom Penh, and Kampot.', flavorProfile: 'Silky, fragrant, mildly spiced, and subtly sweet.', vegetarianFriendly: false, vegetarianAlternative: 'Tofu or vegetable amok.', typicalCostUSD: 4.0, typicalCostLocalCurrency: '16,000 KHR (about US$4.00, Dec 2026)', bestAuthenticPlaces: ['Local Khmer restaurants in Siem Reap and Phnom Penh'] },
      { name: 'Beef Lok Lak', localName: 'Lok lak sach ko', category: 'Signature Main', description: 'Marinated stir-fried beef cubes served over crisp lettuce, tomatoes, and cucumber with a lime and Kampot black pepper dipping sauce.', traditionOrHistory: 'Popular everyday bistro dish highlighting southern Cambodia’s famed Kampot pepper.', flavorProfile: 'Savory, peppery, citrusy, and fresh.', vegetarianFriendly: false, vegetarianAlternative: 'Tofu lok lak.', typicalCostUSD: 3.5, typicalCostLocalCurrency: '14,000 KHR (about US$3.50, Dec 2026)', bestAuthenticPlaces: ['Kampot riverside eateries and Phnom Penh diners'] },
      { name: 'Kuy Teav', localName: 'Kuy teav', category: 'Soup / Stew', description: 'Clear pork-and-dried-shrimp broth with rice noodles, herbs, bean sprouts, lime, and garlic oil.', traditionOrHistory: 'Cambodia’s classic morning noodle soup eaten nationwide.', flavorProfile: 'Clean, aromatic, lightly savory.', vegetarianFriendly: false, vegetarianAlternative: 'Ask for vegetable broth with tofu.', typicalCostUSD: 2.0, typicalCostLocalCurrency: '8,000 KHR (about US$2.00, Dec 2026)', bestAuthenticPlaces: ['Morning market stalls in Phnom Penh and Siem Reap'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Moderate / Common Substitutes',
      summary: 'Siem Reap and Phnom Penh have dedicated vegetarian restaurants, though traditional Khmer cooking commonly uses fish sauce and prahok (fermented fish paste).',
      hiddenNonVegIngredients: ['Prahok (fermented fish paste)', 'Fish sauce (teuk trey)'],
      helpfulLocalPhrases: [
        { phrase: 'Knhom nham bours.', english: 'I am vegetarian.' },
      ],
      stapleVegDishes: ['Vegetable amok', 'Tofu lok lak', 'Stir-fried morning glory (trakuon)'],
    },
    expatHurdles: [
      { title: 'Fermented Fish Paste (Prahok)', category: 'Hidden Ingredients / Allergens', description: 'Used subtly to deepen flavor in many classic broths and dips.', workaroundTip: 'Specify no fish sauce or shrimp/fish paste when ordering.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.2, casualRestaurantMealUSD: 4.5, midRangeDinnerForTwoUSD: 20.0, highEndFineDiningUSD: 55.0, localBeerOrWineGlassUSD: 1.5, specialtyCoffeeUSD: 2.0,
      groceriesVsDiningOutVerdict: 'Local Khmer meals are inexpensive; imported Western goods cost noticeably more.',
      waterSafety: 'Bottled or Filtered Only', waterDetails: 'Always drink bottled or filtered water rather than tap water.',
      eatingOutHygieneScore: 72, hygieneGuidance: 'Choose busy venues with freshly cooked hot food.',
      streetFoodSafetyTips: ['Prefer steaming noodle soups and made-to-order stir-fries.'],
      produceWashingAdvice: 'Wash raw produce in bottled or filtered water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Neighborhood fresh markets supply vegetables, herbs, tropical fruit, and Kampot pepper.',
      supermarketChains: ['AEON', 'Lucky Supermarket', 'Chip Mong Supermarket'],
      importedWesternGoodsAvailability: 'Available in Specialty Expat Delis',
    },
  },

  laos: {
    countryId: 'laos',
    countryName: 'Laos',
    cuisineHeadline: 'Sticky Rice, Fresh Herbs & Mekong River Comfort Dishes',
    culinaryTraditionsOverview: 'Lao cuisine centers on steamed sticky rice (khao niao), fresh herbs, lime, galangal, and grilled or minced salads shaped by Mekong river life.',
    routines: [
      { mealName: 'Breakfast', timing: '6:30 AM – 8:30 AM', typicalFoods: ['Khao piak sen noodle soup', 'Khao jee baguette sandwich', 'Lao coffee'], culturalImportance: 'Warm bowls of noodle soup and fresh bakery bread.' },
      { mealName: 'Lunch', timing: '12:00 PM – 1:30 PM', typicalFoods: ['Larb, green papaya salad, and sticky rice'], culturalImportance: 'Communal basket of sticky rice shared with dipping dishes.' },
      { mealName: 'Dinner', timing: '6:00 PM – 8:30 PM', typicalFoods: ['Grilled Mekong fish, jeow dips, and soups'], culturalImportance: 'Unhurried riverside family meals.' },
    ],
    nationalDishes: [
      { name: 'Larb (Laap)', localName: 'ລາບ (Laap)', category: 'Signature Main', description: 'Warm minced meat or fish salad tossed with toasted rice powder, lime juice, fish sauce, shallots, mint, and chili.', traditionOrHistory: 'Considered the unofficial national dish of Laos, served to wish good fortune.', flavorProfile: 'Bright, herbal, nutty, tangy, and savory.', vegetarianFriendly: false, vegetarianAlternative: 'Mushroom or tofu laap.', typicalCostUSD: 3.0, typicalCostLocalCurrency: '65,000 LAK (about US$3.00, Dec 2026)', bestAuthenticPlaces: ['Vientiane and Luang Prabang local eateries'] },
      { name: 'Khao Piak Sen', localName: 'ເຂົ້າປຽກເສັ້ນ', category: 'Soup / Stew', description: 'Chewy handmade rice-and-tapioca noodle soup in a rich chicken or pork broth topped with herbs, crispy garlic, and lime.', traditionOrHistory: 'Beloved everyday comfort noodle soup across Laos.', flavorProfile: 'Hearty, savory, silky, and aromatic.', vegetarianFriendly: false, vegetarianAlternative: 'Vegetable broth version available at select cafes.', typicalCostUSD: 2.0, typicalCostLocalCurrency: '43,000 LAK (about US$2.00, Dec 2026)', bestAuthenticPlaces: ['Morning stalls in Luang Prabang and Vientiane'] },
      { name: 'Tam Mak Hoong', localName: 'ຕຳໝາກຫຸ່ງ', category: 'Street Food / Snack', description: 'Hand-pounded green papaya salad dressed with lime, chili, tomatoes, yardlong beans, and traditional fermented fish sauce.', traditionOrHistory: 'Iconic Lao mortar-and-pestle dish known for bold savory flavor.', flavorProfile: 'Spicy, tangy, crunchy, and pungent.', vegetarianFriendly: false, vegetarianAlternative: 'Request without padaek (fermented fish sauce) or dried shrimp.', typicalCostUSD: 1.8, typicalCostLocalCurrency: '39,000 LAK (about US$1.80, Dec 2026)', bestAuthenticPlaces: ['Night markets and roadside stalls nationwide'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Moderate / Common Substitutes',
      summary: 'Vegetarian options exist in Luang Prabang and Vientiane tourist corridors, while traditional dishes often include padaek (fermented fish sauce).',
      hiddenNonVegIngredients: ['Padaek (fermented fish sauce)', 'Fish sauce'],
      helpfulLocalPhrases: [
        { phrase: 'Khoi kin jay.', english: 'I eat vegetarian.' },
      ],
      stapleVegDishes: ['Sticky rice with jeow mak len (roasted tomato dip)', 'Mushroom laap', 'Stir-fried vegetables'],
    },
    expatHurdles: [
      { title: 'Fermented Fish Sauce (Padaek)', category: 'Hidden Ingredients / Allergens', description: 'Gives Lao papaya salad a stronger flavor than Thai som tam.', workaroundTip: 'Ask for no padaek if you prefer a lighter or vegetarian dish.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.0, casualRestaurantMealUSD: 4.5, midRangeDinnerForTwoUSD: 20.0, highEndFineDiningUSD: 50.0, localBeerOrWineGlassUSD: 1.5, specialtyCoffeeUSD: 2.0,
      groceriesVsDiningOutVerdict: 'Local markets and noodle shops are inexpensive; imported items are pricier.',
      waterSafety: 'Bottled or Filtered Only', waterDetails: 'Drink only bottled or filtered water.',
      eatingOutHygieneScore: 70, hygieneGuidance: 'Choose busy food stalls and restaurants serving freshly cooked hot meals.',
      streetFoodSafetyTips: ['Order cooked-to-order soups and grilled dishes.'],
      produceWashingAdvice: 'Wash raw produce with bottled or filtered water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Morning markets sell sticky rice, organic highland coffee, fresh herbs, and river produce.',
      supermarketChains: ['Rimping / Local Mini-Marts', 'D-Mart', 'Kok Kok Mega Mart'],
      importedWesternGoodsAvailability: 'Limited / Expensive Imports',
    },
  },

  singapore: {
    countryId: 'singapore',
    countryName: 'Singapore',
    cuisineHeadline: 'UNESCO-Recognized Hawker Culture Across Four Traditions',
    culinaryTraditionsOverview: 'Singapore’s food culture brings together Chinese, Malay, Indian, and Peranakan kitchens in regulated public hawker centers alongside contemporary restaurants.',
    routines: [
      { mealName: 'Breakfast', timing: '7:30 AM – 9:30 AM', typicalFoods: ['Kaya toast, soft-boiled eggs, and kopi', 'Prata', 'Economic bee hoon'], culturalImportance: 'Fast, reliable start at neighborhood coffeeshops (kopitiam).' },
      { mealName: 'Lunch', timing: '12:00 PM – 2:00 PM', typicalFoods: ['Chicken rice, laksa, or mixed rice at hawker centers'], culturalImportance: 'Affordable daily dining at air-conditioned or open-air food centers.' },
      { mealName: 'Dinner', timing: '6:30 PM – 9:30 PM', typicalFoods: ['Hawker specialties, seafood, or international dining'], culturalImportance: 'Central social activity across neighborhoods.' },
    ],
    nationalDishes: [
      { name: 'Hainanese Chicken Rice', localName: '海南鸡饭', category: 'Signature Main', description: 'Poached silky chicken served over fragrant rice cooked in chicken stock, ginger, and pandan, with chili, ginger, and dark soy dips.', traditionOrHistory: 'Adapted from Hainanese immigrant cooking and popularized in Singapore hawker centers.', flavorProfile: 'Delicate, aromatic, savory, and balanced.', vegetarianFriendly: false, vegetarianAlternative: 'Mock-chicken vegetarian stalls in major food centers.', typicalCostUSD: 4.5, typicalCostLocalCurrency: 'S$5.80 (about US$4.50, Dec 2026)', bestAuthenticPlaces: ['Maxwell Food Centre', 'Tiong Bahru Market'] },
      { name: 'Laksa', localName: 'Laksa', category: 'Soup / Stew', description: 'Spicy coconut-milk noodle soup layered with dried shrimp, laksa leaves, fishcake, tofu puffs, and bean sprouts.', traditionOrHistory: 'Signature Peranakan dish blending Chinese noodle soups with Malay spices.', flavorProfile: 'Creamy, rich, spicy, and aromatic.', vegetarianFriendly: false, vegetarianAlternative: 'Vegetarian curry noodles at specialist stalls.', typicalCostUSD: 5.0, typicalCostLocalCurrency: 'S$6.50 (about US$5.00, Dec 2026)', bestAuthenticPlaces: ['Katong / East Coast', 'Old Airport Road Food Centre'] },
      { name: 'Chilli Crab', localName: 'Chilli crab', category: 'Seafood Delicacy', description: 'Whole mud crab stir-fried in a thick, glossy sweet-savory tomato and chili sauce, eaten with fried mantou buns.', traditionOrHistory: 'Created in Singapore in the 1950s and widely served at seafood restaurants.', flavorProfile: 'Tangy, mildly spicy, sweet, and rich.', vegetarianFriendly: false, typicalCostUSD: 35.0, typicalCostLocalCurrency: 'S$45 per shareable portion (about US$35, Dec 2026)', bestAuthenticPlaces: ['East Coast Seafood Centre', 'Riverside seafood restaurants'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Effortless & Abundant',
      veganRating: 'Very Easy',
      glutenFreeRating: 'Very High Awareness',
      summary: 'Halal, Indian vegetarian, and Chinese Buddhist vegetarian stalls are easy to find across nearly every neighborhood.',
      hiddenNonVegIngredients: ['Dried shrimp in laksa paste and chili sauces', 'Pork lard in certain stir-fries'],
      helpfulLocalPhrases: [
        { phrase: 'No meat, no seafood, no oyster sauce please.', english: 'English is spoken natively at virtually all stalls.' },
      ],
      stapleVegDishes: ['Masala dosai', 'Vegetarian bee hoon', 'Yong tau foo (tofu & greens)'],
    },
    expatHurdles: [
      { title: 'Tissue-Packet Seat Saving ("Chope")', category: 'Ordering & Etiquette', description: 'Office workers routinely reserve hawker center tables by leaving a tissue packet on the table.', workaroundTip: 'Look for unclaimed tables before ordering.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 5.0, casualRestaurantMealUSD: 14.0, midRangeDinnerForTwoUSD: 55.0, highEndFineDiningUSD: 140.0, localBeerOrWineGlassUSD: 7.5, specialtyCoffeeUSD: 4.5,
      groceriesVsDiningOutVerdict: 'Hawker meals are among the most cost-effective dining options in the city; alcohol and full-service restaurants carry higher prices.',
      waterSafety: 'Generally Safe from Tap', waterDetails: 'Singapore tap water meets World Health Organization drinking-water standards (PUB).',
      eatingOutHygieneScore: 95, hygieneGuidance: 'All food stalls are inspected and graded by the Singapore Food Agency (SFA).',
      streetFoodSafetyTips: ['SFA hygiene grades are publicly displayed at every licensed stall.'],
      produceWashingAdvice: 'Standard tap water rinsing is safe.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Wet markets and hawker complexes operate side by side in HDB neighborhoods.',
      supermarketChains: ['NTUC FairPrice', 'Cold Storage', 'Sheng Siong', 'Don Don Donki'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  },

  brunei: {
    countryId: 'brunei',
    countryName: 'Brunei Darussalam',
    cuisineHeadline: 'Borneo Rainforest Ingredients, Halal Night Markets & Traditional Rice Dishes',
    culinaryTraditionsOverview: 'Brunei’s cuisine shares roots with Malay and Borneo traditions, featuring sago, fragrant coconut rice, grilled seafood, and halal night-market fare.',
    routines: [
      { mealName: 'Breakfast', timing: '7:00 AM – 9:00 AM', typicalFoods: ['Nasi katok', 'Roti kosong', 'Teh tarik'], culturalImportance: 'Casual morning takeaway and cafe stops.' },
      { mealName: 'Lunch', timing: '12:00 PM – 2:00 PM', typicalFoods: ['Rice dishes with curries, grilled fish, or ambuyat'], culturalImportance: 'Family and office lunches.' },
      { mealName: 'Dinner', timing: '6:00 PM – 9:00 PM', typicalFoods: ['Pasar Malam Gadong grilled skewers and seafood'], culturalImportance: 'Evening visits to open-air night food markets.' },
    ],
    nationalDishes: [
      { name: 'Ambuyat', localName: 'Ambuyat', category: 'Signature Main', description: 'Glossy starchy paste made from the interior trunk of the sago palm, eaten warm using bamboo prongs (chandas) dipped into savory-sour sauces.', traditionOrHistory: 'Brunei’s signature traditional dish, eaten communally around a table.', flavorProfile: 'Neutral, chewy base paired with tangy, spicy cacah dips.', vegetarianFriendly: false, vegetarianAlternative: 'Ask for chili-lime or vegetable-based dips without shrimp paste.', typicalCostUSD: 3.5, typicalCostLocalCurrency: 'B$4.70 (about US$3.50, Dec 2026)', bestAuthenticPlaces: ['Bandar Seri Begawan traditional restaurants'] },
      { name: 'Nasi Katok', localName: 'Nasi katok', category: 'Street Food / Snack', description: 'Simple paper-wrapped portion of steamed rice, fried chicken, and spicy or sweet-savory sambal.', traditionOrHistory: 'Iconic everyday takeaway staple found across Brunei.', flavorProfile: 'Crispy, savory, and spicy.', vegetarianFriendly: false, typicalCostUSD: 1.1, typicalCostLocalCurrency: 'B$1.50 (about US$1.10, Dec 2026)', bestAuthenticPlaces: ['Roadside stalls nationwide'] },
      { name: 'Kelupis', localName: 'Kelupis', category: 'Street Food / Snack', description: 'Glutinous rice steamed with coconut milk and wrapped tightly in nyirik leaves, commonly served with peanut sauce or curry.', traditionOrHistory: 'Traditional festive parcel served at weddings and Hari Raya gatherings.', flavorProfile: 'Fragrant, lightly rich, and coconut-infused.', vegetarianFriendly: true, typicalCostUSD: 1.5, typicalCostLocalCurrency: 'B$2.00 (about US$1.50, Dec 2026)', bestAuthenticPlaces: ['Kianggeh Market and Pasar Malam Gadong'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Moderate / Common Substitutes',
      summary: 'Halal food is universal across Brunei, and Indian restaurants provide reliable vegetarian options.',
      hiddenNonVegIngredients: ['Belacan (fermented shrimp paste) in dips', 'Dried anchovies'],
      helpfulLocalPhrases: [
        { phrase: 'Saya vegetarian.', english: 'I am vegetarian.' },
      ],
      stapleVegDishes: ['Roti canai with dhal', 'Vegetable curry', 'Kelupis'],
    },
    expatHurdles: [
      { title: 'No Public Alcohol Sales', category: 'Ordering & Etiquette', description: 'Restaurants and cafes do not serve alcohol under national law.', workaroundTip: 'Mocktails, fresh juices, and specialty coffees are widely available.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 2.5, casualRestaurantMealUSD: 6.0, midRangeDinnerForTwoUSD: 28.0, highEndFineDiningUSD: 70.0, localBeerOrWineGlassUSD: 0, specialtyCoffeeUSD: 3.5,
      groceriesVsDiningOutVerdict: 'Night-market and local cafe meals are affordable; note public alcohol sales are prohibited.',
      waterSafety: 'Safe in Major Cities / Filter Preferred', waterDetails: 'Tap water is treated in urban areas, though many households filter drinking water.',
      eatingOutHygieneScore: 84, hygieneGuidance: 'Food outlets follow municipal and halal hygiene standards.',
      streetFoodSafetyTips: ['Select busy stalls cooking fresh hot food at night markets.'],
      produceWashingAdvice: 'Wash raw produce with filtered or clean tap water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Tamu Kianggeh and Pasar Malam Gadong offer local produce, fish, and cooked snacks.',
      supermarketChains: ['Supa Save', 'Hua Ho', 'Soon Lee'],
      importedWesternGoodsAvailability: 'Available in Specialty Expat Delis',
    },
  },

  'timor-leste': {
    countryId: 'timor-leste',
    countryName: 'Timor-Leste (East Timor)',
    cuisineHeadline: 'Portuguese Breads, Highland Coffee & Coastal Grilled Fish',
    culinaryTraditionsOverview: 'Timor-Leste blends indigenous mountain staples—corn, cassava, sweet potato, and fresh greens—with Portuguese baking and coastal seafood grilling.',
    routines: [
      { mealName: 'Breakfast', timing: '7:00 AM – 9:00 AM', typicalFoods: ['Fresh pão rolls', 'Timorese highland coffee', 'Seasonal fruit'], culturalImportance: 'Morning bread and espresso reflect Portuguese heritage.' },
      { mealName: 'Lunch', timing: '12:00 PM – 2:00 PM', typicalFoods: ['Rice, beans, grilled fish, or local stews'], culturalImportance: 'Hearty midday meal.' },
      { mealName: 'Dinner', timing: '6:30 PM – 8:30 PM', typicalFoods: ['Grilled seafood along Dili’s waterfront or home-style plates'], culturalImportance: 'Social coastal dining around sunset.' },
    ],
    nationalDishes: [
      { name: 'Ikan Saboko', localName: 'Ikan saboko', category: 'Seafood Delicacy', description: 'Mackerel or local reef fish marinated with tamarind, garlic, and spices, wrapped in palm or banana leaves and grilled over embers.', traditionOrHistory: 'Coastal Timorese classic prepared along the northern shore and Atauro Island.', flavorProfile: 'Smoky, tangy, spiced, and fresh.', vegetarianFriendly: false, typicalCostUSD: 5.0, typicalCostLocalCurrency: 'US$5.00 (official currency is USD)', bestAuthenticPlaces: ['Dili beachfront grills and Atauro Island'] },
      { name: 'Batar Da’an', localName: 'Batar da’an', category: 'Signature Main', description: 'Warm hearty mash of boiled corn kernels, mung beans, and pumpkin or squash.', traditionOrHistory: 'Long-standing agricultural comfort food eaten across mountain villages.', flavorProfile: 'Earthy, mildly sweet, and comforting.', vegetarianFriendly: true, typicalCostUSD: 3.0, typicalCostLocalCurrency: 'US$3.00 (official currency is USD)', bestAuthenticPlaces: ['Local eateries in Dili, Baucau, and Maubisse'] },
      { name: 'Katupa', localName: 'Katupa', category: 'Street Food / Snack', description: 'Rice cooked in coconut milk inside woven coconut-leaf pouches.', traditionOrHistory: 'Traditional portable staple served alongside grilled fish and meat.', flavorProfile: 'Fragrant, lightly rich, and mild.', vegetarianFriendly: true, typicalCostUSD: 1.5, typicalCostLocalCurrency: 'US$1.50 (official currency is USD)', bestAuthenticPlaces: ['Local markets in Dili and coastal towns'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Limited Outside Major Cities',
      summary: 'Beans, corn, rice, and seasonal produce provide staples, while specialty vegetarian menus are concentrated in Dili cafes.',
      hiddenNonVegIngredients: ['Fish stock in some coastal soups'],
      helpfulLocalPhrases: [
        { phrase: 'Hau la han naan.', english: 'I do not eat meat.' },
      ],
      stapleVegDishes: ['Batar da’an', 'Katupa', 'Steamed greens with chili'],
    },
    expatHurdles: [
      { title: 'Imported Grocery Pricing', category: 'Payment & Tipping', description: 'Because Timor-Leste uses USD and imports packaged goods, Western supermarket items are relatively expensive.', workaroundTip: 'Shop at local produce markets for fruit, vegetables, and fresh fish.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 3.5, casualRestaurantMealUSD: 7.5, midRangeDinnerForTwoUSD: 28.0, highEndFineDiningUSD: 60.0, localBeerOrWineGlassUSD: 2.5, specialtyCoffeeUSD: 2.5,
      groceriesVsDiningOutVerdict: 'Local fish and produce markets are modest; imported Western food in Dili supermarkets is pricier.',
      waterSafety: 'Bottled or Filtered Only', waterDetails: 'Drink bottled or filtered water; avoid drinking tap water.',
      eatingOutHygieneScore: 68, hygieneGuidance: 'Choose established cafes and busy grilled-fish vendors.',
      streetFoodSafetyTips: ['Order freshly grilled seafood and thoroughly cooked hot meals.'],
      produceWashingAdvice: 'Wash raw produce with filtered or bottled water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Local markets in Dili (such as Taibesi) sell local corn, coffee, greens, and catch of the day.',
      supermarketChains: ['Leader Supermarket', 'Dili Mart', 'Kmanek'],
      importedWesternGoodsAvailability: 'Limited / Expensive Imports',
    },
  },

  myanmar: {
    countryId: 'myanmar',
    countryName: 'Myanmar (Burma)',
    cuisineHeadline: 'Fermented Tea-Leaf Salads, Rich Noodle Soups & Tea-Shop Culture',
    culinaryTraditionsOverview: 'Myanmar’s cuisine sits at the crossroads of South, East, and Southeast Asia, characterized by savory curries, sour bamboo shoots, fermented tea leaves, and bustling roadside tea shops.',
    routines: [
      { mealName: 'Breakfast', timing: '6:30 AM – 8:30 AM', typicalFoods: ['Mohinga', 'Shan noodles', 'Sweet milk tea and fritters'], culturalImportance: 'Social morning visits to neighborhood tea shops.' },
      { mealName: 'Lunch', timing: '12:00 PM – 1:30 PM', typicalFoods: ['Burmese curry rice sets with side salads and clear soup'], culturalImportance: 'Main midday meal.' },
      { mealName: 'Dinner', timing: '6:00 PM – 8:00 PM', typicalFoods: ['Light curries, soups, and tea-leaf salad'], culturalImportance: 'Shared family dishes.' },
    ],
    nationalDishes: [
      { name: 'Mohinga', localName: 'မုန့်ဟင်းခါး', category: 'Soup / Stew', description: 'Rich catfish and chickpea-flour noodle soup scented with lemongrass, ginger, banana stem, and garlic, topped with crisp fritters and lime.', traditionOrHistory: 'Widely regarded as Myanmar’s national dish, eaten most commonly for breakfast.', flavorProfile: 'Savory, herbal, comforting, and aromatic.', vegetarianFriendly: false, vegetarianAlternative: 'Check for vegetarian chickpea noodle soups at Buddhist eateries.', typicalCostUSD: 1.5, typicalCostLocalCurrency: 'Check local MMK market rate (about US$1.50 equivalent, Dec 2026)', bestAuthenticPlaces: ['Yangon morning stalls (when safe to travel)'] },
      { name: 'Tea Leaf Salad', localName: 'လက်ဖက်သုပ် (Lahpet thoke)', category: 'Street Food / Snack', description: 'Pickled fermented tea leaves tossed with crunchy fried beans, peanuts, toasted sesame seeds, cabbage, tomato, garlic oil, and lime.', traditionOrHistory: 'Ceremonial hospitality dish unique to Myanmar.', flavorProfile: 'Earthy, tangy, nutty, and crunchy.', vegetarianFriendly: true, vegetarianAlternative: 'Ask for no dried shrimp (bazun chauk) or fish sauce.', typicalCostUSD: 2.0, typicalCostLocalCurrency: 'Check local MMK market rate (about US$2.00 equivalent, Dec 2026)', bestAuthenticPlaces: ['Tea shops and Burmese restaurants'] },
      { name: 'Shan Noodles', localName: 'ရှမ်းခေါက်ဆွဲ (Shan khao swe)', category: 'Signature Main', description: 'Flat rice noodles tossed or served in broth with tomato-based spiced chicken or pork sauce, crushed peanuts, garlic oil, and pickled mustard greens.', traditionOrHistory: 'Traditional dish of the Shan State highlands around Inle Lake and Taunggyi.', flavorProfile: 'Bright, tangy-savory, and gently spiced.', vegetarianFriendly: false, vegetarianAlternative: 'Vegetarian chickpea tofu (shan tofu) version.', typicalCostUSD: 1.8, typicalCostLocalCurrency: 'Check local MMK market rate (about US$1.80 equivalent, Dec 2026)', bestAuthenticPlaces: ['Shan specialty noodle shops'] },
    ],
    dietaryRestrictions: {
      vegetarianRating: 'Moderate / Some Planning',
      veganRating: 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: 'Limited Outside Major Cities',
      summary: 'Chickpea tofu, fermented tea leaves, and vegetable fritters are common, though fish sauce and dried shrimp frequently appear in salads and broths.',
      hiddenNonVegIngredients: ['Fish sauce (ngan pya ye)', 'Dried shrimp powder', 'Shrimp paste (ngapi)'],
      helpfulLocalPhrases: [
        { phrase: 'Thathalut sar de.', english: 'I eat vegetarian.' },
      ],
      stapleVegDishes: ['Vegetarian lahpet thoke (no dried shrimp)', 'Shan tofu fries', 'Pickled ginger salad'],
    },
    expatHurdles: [
      { title: 'Travel Advisory Notice', category: 'Payment & Tipping', description: 'Multiple governments advise against travel to parts or all of Myanmar due to armed conflict and instability. Do not publish this page for commercial sale without review.', workaroundTip: 'Check official foreign-ministry travel advisories before any travel.' },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: 1.5, casualRestaurantMealUSD: 3.5, midRangeDinnerForTwoUSD: 15.0, highEndFineDiningUSD: 40.0, localBeerOrWineGlassUSD: 1.5, specialtyCoffeeUSD: 1.8,
      groceriesVsDiningOutVerdict: 'Kyat exchange rates fluctuate widely; verify current local prices before budgeting.',
      waterSafety: 'Bottled or Filtered Only', waterDetails: 'Drink bottled or properly filtered water only.',
      eatingOutHygieneScore: 62, hygieneGuidance: 'Prioritize clean, freshly cooked hot food; note ongoing safety advisories.',
      streetFoodSafetyTips: ['Avoid uncooked salads washed in unknown water.'],
      produceWashingAdvice: 'Wash raw produce in bottled or filtered water.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: 'Neighborhood markets operate seasonally; check local conditions and advisories.',
      supermarketChains: ['City Mart', 'Ocean Supercenter'],
      importedWesternGoodsAvailability: 'Limited / Expensive Imports',
    },
  },
};

/**
 * Regional profile generator for countries without a curated gastronomy entry.
 * Intentionally omits fabricated national dishes and Spanish placeholders — when
 * nationalDishes is empty, UI and SSR hide the dishes showcase cleanly.
 */
export function getCountryGastronomyProfile(country: Country): CountryGastronomyProfile {
 const value=originalgetCountryGastronomyProfile(country)
 if(country.id==='switzerland')return {...value,cuisineHeadline:'Winter dishes in Zürich',culinaryTraditionsOverview:ch.cards.find(c=>c.key==='CH-07-01')!.text,nationalDishes:ch.menu.map(([name,price,category]):ATDish=>({
   name:String(name),localName:String(name).split(' • ')[0],category:category as ATDish['category'],
   typicalCostUSD:Math.round(+price/ch.fx*100)/100,typicalCostLocalCurrency:'CHF '+Number(price).toFixed(2),
   description:String(category)+' · Winter menu',traditionOrHistory:'Restaurant example, not a national price average.',
   flavorProfile:'Ask about ingredients, stock, alcohol and allergens when ordering.',vegetarianFriendly:false,
   bestAuthenticPlaces:[ch.venue],menuUrl:ch.sources.menuWinter
 }))}
 if(country.id==='austria')return {...value,cuisineHeadline:'Vienna at the table · 11 menu choices',culinaryTraditionsOverview:'Start with clear soup and sliced pancakes, compare pork and chicken schnitzel, or order boiled beef with apple horseradish. These examples come from one Viennese restaurant. Meal schedules below illustrate a day and vary by household.',nationalDishes:at.menu.map(([name,localName,category,price,traditionOrHistory,flavorProfile]):ATDish=>({name,localName,category:category as ATDish['category'],typicalCostUSD:Math.round(+price*at.fx*100)/100,typicalCostLocalCurrency:'€'+price,description:localName+' · Figlmüller Wollzeile, Vienna',traditionOrHistory,flavorProfile,vegetarianFriendly:category==='Vegetarian'||name==='Small mixed salad',bestAuthenticPlaces:['Figlmüller Wollzeile · Vienna'],menuUrl:at.sources.menu}))}
 if(country.id==='montenegro')return {...value,nationalDishes:montenegroMenu}
 const r=six[country.id]
 if(!r)return value
 const b=scenario(country.id)

 const edition=fiveEditions[country.id as keyof typeof fiveEditions]
 if(edition){
   if(edition.fieldGuide.some(g=>g.title==='One order, three decisions')){
    value.nationalDishes=edition.dishes.map((dish,i)=>({
     name:dish,category:'Signature Main',description:edition.kitchen[i],
     traditionOrHistory:edition.fieldGuide.find(g=>g.title==='At the table')?.cards[i]?.text??'',
     flavorProfile:'Preparation varies by kitchen',vegetarianFriendly:false,
     vegetarianAlternative:'Ask about animal stock, cooking fat and shared utensils.',
     typicalCostUSD:Math.round(b.meals/10),typicalCostLocalCurrency:'Meal allowance only',bestAuthenticPlaces:[]
    }))
   }
   value.cuisineHeadline='A first taste of '+country.name
   value.culinaryTraditionsOverview=edition.dishes.map((dish,i)=>dish+' · '+edition.kitchen[i]).join(' ')
 }
 const meal=Math.round(b.meals/10)
 value.expatHurdles=value.expatHurdles.map(h=>({...h,
  workaroundTip:/[$€]\d/.test(h.workaroundTip)?'Confirm the unit price, serving size and service charge before ordering.':h.workaroundTip,
  description:/[$€]\d/.test(h.description)?'Check whether the quoted price includes local taxes and service.':h.description}))

 value.nationalDishes=value.nationalDishes.map(v=>({...v,typicalCostUSD:meal,typicalCostLocalCurrency:"Check the current menu"}))
 value.costsAndHygiene={...value.costsAndHygiene,produceWashingAdvice:'Use safe water to wash produce. Follow local public health guidance.',streetFoodOrMarketMealUSD:Math.round(meal/2),
 casualRestaurantMealUSD:meal,midRangeDinnerForTwoUSD:meal*4,highEndFineDiningUSD:meal*6,
 localBeerOrWineGlassUSD:Math.round(meal/3),specialtyCoffeeUSD:Math.round(meal/4),
 groceriesVsDiningOutVerdict:'These are spending limits for planning. Check a dated menu and compare ten meals with your grocery allowance.'}

 return value
}
function originalgetCountryGastronomyProfile(country: Country): CountryGastronomyProfile {
  const existing = CURATED_GASTRONOMY_PROFILES[country.id];
  if (existing) {
    return existing;
  }

  const region = country.region;
  const budget = country.costOfLiving?.monthlyBudgetSingleUSD || 1800;
  const isHighCost = budget > 2400;
  const isLowCost = budget < 1600;

  const headline = `${country.name} Dining Overview & Water Guidance`;
  const traditions = `Curated dish-by-dish culinary data for ${country.name} is still being verified. Below are general dining cost benchmarks and water-safety notes.`;
  const waterSafety: 'Generally Safe from Tap' | 'Safe in Major Cities / Filter Preferred' | 'Bottled or Filtered Only' =
    region === 'Europe' ? 'Generally Safe from Tap' : 'Safe in Major Cities / Filter Preferred';
  const waterDetails =
    region === 'Europe'
      ? `Check local municipal guidance in ${country.name}; tap water in major European cities is generally potable.`
      : `Verify local tap-water potability in ${country.name}; many visitors prefer filtered or bottled water for drinking.`;

  const streetMeal = isLowCost ? 3.0 : isHighCost ? 8.5 : 5.0;
  const casualMeal = country.costOfLiving?.mealInexpensiveUSD || (isLowCost ? 7.0 : isHighCost ? 18.0 : 12.0);
  const midDinner = isLowCost ? 26.0 : isHighCost ? 65.0 : 40.0;
  const hygieneScore = region === 'Europe' ? 88 : 74;

  // Empty array signals UI & SSR to hide the uncurated local dishes section rather than displaying placeholders
  const fallbackDishes: NationalDish[] = [];

  return {
    countryId: country.id,
    countryName: country.name,
    cuisineHeadline: headline,
    culinaryTraditionsOverview: traditions,
    routines: [
      {
        mealName: 'Breakfast',
        timing: '7:30 AM – 9:30 AM',
        typicalFoods: ['Coffee or tea with local bakery items or seasonal fruit'],
        culturalImportance: 'Varies by region and local customs.',
      },
      {
        mealName: 'Lunch',
        timing: '12:30 PM – 2:30 PM',
        typicalFoods: ['Midday set menu or neighborhood cafe meal'],
        culturalImportance: 'Common midday break.',
      },
      {
        mealName: 'Dinner',
        timing: '7:00 PM – 9:30 PM',
        typicalFoods: ['Local restaurant or home-cooked seasonal meal'],
        culturalImportance: 'Varies widely by household and region.',
      },
    ],
    nationalDishes: fallbackDishes,
    dietaryRestrictions: {
      vegetarianRating: region === 'Europe' ? 'Very Easy' : 'Moderate / Some Planning',
      veganRating: region === 'Europe' ? 'Very Easy' : 'Moderate / Focus on Specialty Spots',
      glutenFreeRating: region === 'Europe' ? 'Very High Awareness' : 'Moderate / Common Substitutes',
      summary: `Vegetarian and dietary options vary by city in ${country.name}. Confirm ingredients directly with restaurant staff, especially regarding broths, sauces, and cooking oils.`,
      hiddenNonVegIngredients: [
        'Meat or seafood broths in soups and sauces',
        'Animal fats used in select pastries or frying',
      ],
      helpfulLocalPhrases: [
        {
          phrase: `Check local phrasebook in ${country.language} for "I am vegetarian / no meat or fish."`,
          english: 'Ask locally for the exact phrasing before dining.',
        },
      ],
      stapleVegDishes: [],
    },
    expatHurdles: [
      {
        title: 'Local Kitchen & Dining Schedules',
        category: 'Meal Timings & Schedules',
        description: `Opening hours vary widely between ${country.capital} and smaller towns in ${country.name}.`,
        workaroundTip: 'Check restaurant hours in advance, especially outside major city centers.',
      },
      {
        title: 'Menu Translation',
        category: 'Ordering & Etiquette',
        description: `Local eateries outside tourist districts may print menus exclusively in ${country.language}.`,
        workaroundTip: 'Use a camera translation app or ask staff for daily options.',
      },
      {
        title: 'Tipping & Service Charges',
        category: 'Payment & Tipping',
        description: `Confirm whether a service charge is already included on bills in ${country.name}.`,
        workaroundTip: 'Follow local customs rather than assuming North American tipping percentages.',
      },
    ],
    costsAndHygiene: {
      streetFoodOrMarketMealUSD: streetMeal,
      casualRestaurantMealUSD: casualMeal,
      midRangeDinnerForTwoUSD: midDinner,
      highEndFineDiningUSD: midDinner * 2.2,
      localBeerOrWineGlassUSD: Math.round(casualMeal * 0.25),
      specialtyCoffeeUSD: Math.round(casualMeal * 0.2),
      groceriesVsDiningOutVerdict: `Dining out casually in ${country.name} offers tremendous quality and value. Many retirees combine weekly farmers market shopping with frequent visits to neighborhood bistros.`,
      waterSafety,
      waterDetails,
      eatingOutHygieneScore: hygieneScore,
      hygieneGuidance: `Hospitality establishments in ${country.name} are subject to regular government health inspections. Both neighborhood bistros and modern restaurants maintain clean, professional standards.`,
      streetFoodSafetyTips: [
        'Select busy stalls with high local foot traffic and fast turnover.',
        'Choose foods cooked fresh to order at high heat.',
      ],
      produceWashingAdvice: 'Wash raw produce in potable tap or filtered water before consumption.',
    },
    marketAndGroceryCulture: {
      freshMarketsOverview: `Towns across ${country.name} feature bustling fresh produce markets where regional farmers sell fruits, vegetables, cheeses, and seafood at affordable local prices.`,
      supermarketChains: ['Major Regional Supermarkets', 'Local Neighborhood Mini-Markets', 'Carrefour / Lidl / Local Chains'],
      importedWesternGoodsAvailability: 'Widely Available in Supermarkets',
    },
  };
}
