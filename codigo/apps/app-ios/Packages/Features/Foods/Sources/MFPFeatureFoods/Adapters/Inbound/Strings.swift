// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var commonCancel: String { pick("Cancelar", "Cancel") }
    static var commonSave: String { pick("Salvar", "Save") }
    static var commonClose: String { pick("Fechar", "Close") }
    static var commonBack: String { pick("Voltar", "Back") }
    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static var commonNetwork: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static var commonLoading: String { pick("Carregando…", "Loading…") }
    static var foodsError: String { pick("Não foi possível carregar. Tente de novo em instantes.", "Couldn't load. Try again in a moment.") }
    static var commonLoadError: String { pick("Não foi possível carregar", "Couldn't load") }
    static var commonMainAction: String { pick("Ação principal", "Main action") }
    static var foodsTitle: String { pick("Alimentos", "Foods") }
    static var navNutrition: String { pick("Alimentação", "Nutrition") }
    static func shellLoadingModule(_ module: String) -> String { pick("Carregando \(module)…", "Loading \(module)…") }
    static var foodsEmpty: String { pick("Nenhum alimento cadastrado", "No foods yet") }
    static var foodsPlaceholderBody: String { pick("Catálogo de alimentos e macros por membro.", "Food catalog and macros per member.") }
    static var dataOfflineAction: String { pick("Sem conexão. Tente quando estiver online", "Offline. Try again when you're online") }
    static var nutritionBreakfast: String { pick("Café da manhã", "Breakfast") }
    static var nutritionLunch: String { pick("Almoço", "Lunch") }
    static var nutritionAfternoonSnack: String { pick("Lanche da tarde", "Afternoon snack") }
    static var nutritionDinner: String { pick("Jantar", "Dinner") }
    static var nutritionLateSnack: String { pick("Lanche da noite", "Late-night snack") }
    static var nutritionMeal: String { pick("Refeição", "Meal") }
    static var nutritionMacros: String { pick("Macros", "Macros") }
    static var nutritionCalories: String { pick("Calorias", "Calories") }
    static var nutritionCarbs: String { pick("Carboidrato", "Carbs") }
    static var nutritionProtein: String { pick("Proteína", "Protein") }
    static var nutritionFat: String { pick("Gordura", "Fat") }
    static var nutritionSaturated: String { pick("Saturada", "Saturated") }
    static var nutritionUnsaturated: String { pick("Insaturada", "Unsaturated") }
    static var nutritionOptional: String { pick("(opcional)", "(optional)") }
    static var nutritionRecipe: String { pick("Receita", "Recipe") }
    static var nutritionMeasure: String { pick("Medida", "Measure") }
    static var nutritionFacts: String { pick("Informação nutricional", "Nutrition facts") }
    static func nutritionFactsPer(_ amount: String) -> String { pick("Informação nutricional (por \(amount))", "Nutrition facts (per \(amount))") }
    static func nutritionValuesPer(_ amount: String) -> String { pick("Valores por \(amount)", "Values per \(amount)") }
    static func nutritionSplitLabel(_ carbs: String, _ protein: String, _ fat: String) -> String { pick("Carboidrato \(carbs)%, proteína \(protein)%, gordura \(fat)% das calorias", "Carbs \(carbs)%, protein \(protein)%, fat \(fat)% of calories") }
    static func nutritionKcalPerServing(_ kcal: String) -> String { pick("\(kcal) kcal por porção", "\(kcal) kcal per serving") }
    static func nutritionContains(_ allergen: String) -> String { pick("Contém \(allergen)", "Contains \(allergen)") }
    static func nutritionRestrictionWarning(_ allergen: String, _ restriction: String, _ member: String) -> String { pick("Contém \(allergen): atenção à \(restriction) de \(member)", "Contains \(allergen): mind \(member)'s \(restriction)") }
    static var nutritionAllergensMissing: String { pick("Alérgenos não informados", "Allergens not provided") }
    static var nutritionLog: String { pick("Registrar", "Log") }
    static var nutritionAdd: String { pick("Adicionar", "Add") }
    static var nutritionEdit: String { pick("Editar", "Edit") }
    static var nutritionDelete: String { pick("Excluir", "Delete") }
    static func nutritionDeleteNamed(_ name: String) -> String { pick("Excluir “\(name)”?", "Delete “\(name)”?") }
    static var nutritionUndo: String { pick("Desfazer", "Undo") }
    static var nutritionMoreActions: String { pick("Mais ações", "More actions") }
    static var nutritionMarkFavorite: String { pick("Marcar como favorito", "Mark as favorite") }
    static var nutritionYou: String { pick("Você", "You") }
    static var nutritionWhoseData: String { pick("De quem são os dados", "Whose data") }
    static var nutritionName: String { pick("Nome", "Name") }
    static var nutritionToday: String { pick("Hoje", "Today") }
    static var nutritionYesterday: String { pick("Ontem", "Yesterday") }
    static var nutritionTomorrow: String { pick("Amanhã", "Tomorrow") }
    static var navDiary: String { pick("Diário", "Diary") }
    static var addFoodTitle: String { pick("Adicionar alimento", "Add food") }
    static var addFoodSearchPlaceholder: String { pick("Buscar alimento ou receita", "Search food or recipe") }
    static var addFoodBarcode: String { pick("Código de barras", "Barcode") }
    static var addFoodQuickCalories: String { pick("Calorias rápidas", "Quick calories") }
    static var addFoodCreate: String { pick("Cadastrar", "Create") }
    static var addFoodTabRecent: String { pick("Recentes", "Recent") }
    static var addFoodTabFavorites: String { pick("Favoritos", "Favorites") }
    static var addFoodTabChosen: String { pick("Escolhidos", "Selected") }
    static func addFoodTabChosenCount(_ count: String) -> String { pick("Escolhidos (\(count))", "Selected (\(count))") }
    static func addFoodChoose(_ name: String) -> String { pick("Escolher \(name)", "Select \(name)") }
    static var addFoodChooseOne: String { pick("Escolher", "Select") }
    static func addFoodUnchoose(_ name: String) -> String { pick("Tirar \(name) dos escolhidos", "Remove \(name) from selected") }
    static func addFoodChosenSummary(_ count: String, _ kcal: String) -> String { pick("Escolhidos: \(count) itens · \(kcal) kcal. Quantidade e medida de cada um podem ser ajustadas antes de registrar.", "Selected: \(count) items · \(kcal) kcal. You can adjust each one's amount and measure before logging.") }
    static func addFoodChosenSummaryOne(_ kcal: String) -> String { pick("Escolhido: 1 item · \(kcal) kcal. A quantidade e a medida podem ser ajustadas antes de registrar.", "Selected: 1 item · \(kcal) kcal. You can adjust its amount and measure before logging.") }
    static func addFoodDiscardTitle(_ count: String) -> String { pick("Descartar \(count) itens escolhidos?", "Discard \(count) selected items?") }
    static var addFoodDiscardTitleOne: String { pick("Descartar 1 item escolhido?", "Discard 1 selected item?") }
    static func addFoodDiscardBody(_ names: String) -> String { pick("\(names) ainda não foram registrados.", "\(names) have not been logged yet.") }
    static func addFoodDiscardBodyOne(_ name: String) -> String { pick("\(name) ainda não foi registrado.", "\(name) has not been logged yet.") }
    static var addFoodKeepChoosing: String { pick("Continuar escolhendo", "Keep selecting") }
    static var addFoodDiscard: String { pick("Descartar", "Discard") }
    static func addFoodOverline(_ meal: String) -> String { pick("Diário · \(meal)", "Diary · \(meal)") }
    static func addFoodLogCount(_ count: String) -> String { pick("Registrar \(count) itens", "Log \(count) items") }
    static var addFoodLogCountOne: String { pick("Registrar 1 item", "Log 1 item") }
    static func addFoodLoggedCount(_ count: String, _ meal: String) -> String { pick("\(count) itens registrados no \(meal).", "\(count) items logged to \(meal).") }
    static var addFoodViewDiary: String { pick("Ver diário", "View diary") }
    static var addFoodCreateWhat: String { pick("Cadastrar o quê?", "What do you want to create?") }
    static var addFoodNewFood: String { pick("Novo alimento", "New food") }
    static var addFoodNewFoodHint: String { pick("Um produto ou ingrediente, com os valores do rótulo", "A product or ingredient, with the values on the label") }
    static var addFoodNewRecipe: String { pick("Nova receita", "New recipe") }
    static var addFoodNewRecipeHint: String { pick("Um prato da família, feito de alimentos", "A family dish, made of foods") }
    static func addFoodNothingFound(_ text: String) -> String { pick("Nada encontrado para “\(text)”", "Nothing found for “\(text)”") }
    static var addFoodNothingFoundBody: String { pick("Cadastre o alimento ou crie a receita para a família usar sempre.", "Create the food or the recipe so the family can always use it.") }
    static var addFoodCreateRecipe: String { pick("Criar receita", "Create recipe") }
    static var addFoodHowMuch: String { pick("Quanto?", "How much?") }
    static func addFoodRecipeSubtitle(_ count: String, _ allergen: String, _ restriction: String, _ member: String) -> String { pick("Receita da família · rende \(count) porções · contém \(allergen): atenção à \(restriction) de \(member)", "Family recipe · makes \(count) servings · contains \(allergen): mind \(member)'s \(restriction)") }
    static func addFoodRecipeSubtitleOne(_ allergen: String, _ restriction: String, _ member: String) -> String { pick("Receita da família · rende 1 porção · contém \(allergen): atenção à \(restriction) de \(member)", "Family recipe · makes 1 serving · contains \(allergen): mind \(member)'s \(restriction)") }
    static func addFoodRestrictionConfirm(_ name: String, _ allergen: String) -> String { pick("\(name) está marcado com \(allergen). O aviso não impede: registrar mesmo assim?", "\(name) is marked as containing \(allergen). The warning doesn't stop you: log it anyway?") }
    static var addFoodRestrictionConfirmDiet: String { pick("O aviso não impede: registrar mesmo assim?", "The warning doesn't stop you: log it anyway?") }
    static func addFoodRestrictionListTitle(_ count: String) -> String { pick("Atenção a \(count) itens", "Check \(count) items") }
    static var addFoodRestrictionListTitleOne: String { pick("Atenção a 1 item", "Check 1 item") }
    static func addFoodRestrictionListConfirm(_ total: String) -> String { pick("O aviso não impede: registrar os \(total) itens mesmo assim?", "The warning doesn't stop you: log the \(total) items anyway?") }
    static var addFoodScanTitle: String { pick("Ler código de barras", "Scan barcode") }
    static var addFoodScanHint: String { pick("Aponte para o código de barras", "Point at the barcode") }
    static var addFoodFlashlight: String { pick("Lanterna", "Flashlight") }
    static var addFoodTypeCode: String { pick("Digitar o código", "Type the code") }
    static var addFoodScannerLabel: String { pick("Leitor de código de barras", "Barcode scanner") }
    static var addFoodCodeHint: String { pick("Os números embaixo das barras, de 8 a 14 dígitos.", "The numbers under the bars, 8 to 14 digits.") }
    static var addFoodSearch: String { pick("Buscar", "Search") }
    static func addFoodCodeNotFound(_ code: String) -> String { pick("Não encontramos o código \(code)", "We couldn't find the code \(code)") }
    static var addFoodCodeNotFoundBody: String { pick("Cadastre o produto com os valores do rótulo. Da próxima vez, a família encontra pelo código.", "Create the product with the values on the label. Next time, the family finds it by the code.") }
    static var addFoodCreateWithCode: String { pick("Cadastrar com este código", "Create with this code") }
    static var addFoodSearchByName: String { pick("Buscar pelo nome", "Search by name") }
    static var addFoodProductFound: String { pick("Produto encontrado", "Product found") }
    static func addFoodCodeLabel(_ code: String) -> String { pick("código \(code)", "code \(code)") }
    static var addFoodCameraTitle: String { pick("Ler com a câmera", "Scan with the camera") }
    static var addFoodCameraBody: String { pick("O app usa a câmera só para ler o número do código. Nenhuma imagem é guardada nem enviada.", "The app uses the camera only to read the code's number. No image is stored or sent.") }
    static var addFoodCameraAllow: String { pick("Usar a câmera", "Use the camera") }
    static var addFoodCameraDenied: String { pick("Sem acesso à câmera", "No access to the camera") }
    static var addFoodCameraDeniedBody: String { pick("Para ler pela câmera, permita o acesso nas configurações do aparelho. Você também pode digitar o código ou buscar pelo nome.", "To scan with the camera, allow access in the device settings. You can also type the code or search by name.") }
    static var addFoodLowLight: String { pick("Está escuro. Ligue a lanterna para ler o código.", "It's dark. Turn on the flashlight to read the code.") }
    static var addFoodFlashlightOff: String { pick("Desligar lanterna", "Turn off flashlight") }
    static var addFoodOnlyAdultsCreate: String { pick("Só um adulto da família cadastra alimentos. Peça a um adulto para cadastrar este produto, ou busque pelo nome.", "Only an adult in the family adds foods. Ask an adult to add this product, or search by name.") }
    static func addFoodProductFoundAt(_ name: String) -> String { pick("\(name) encontrado", "\(name) found") }
    static var addFoodQuickHint: String { pick("Para quando não dá para achar o alimento: só as calorias, e os macros se souber.", "For when you can't find the food: just the calories, and the macros if you know them.") }
    static var addFoodDescription: String { pick("Descrição", "Description") }
    static var addFoodDescriptionHint: String { pick("Até 60 caracteres. Sem descrição, fica “Calorias rápidas”.", "Up to 60 characters. With no description, it shows as “Quick calories”.") }
    static var foodsFromFamily: String { pick("Da família", "Family") }
    static func foodsFromFamilyCount(_ count: String) -> String { pick("Da família (\(count))", "Family (\(count))") }
    static var foodsBaseCatalog: String { pick("Catálogo base", "Base catalog") }
    static var foodsVerified: String { pick("Verificado", "Verified") }
    static var foodsFavorite: String { pick("Favorito", "Favorite") }
    static var foodsSearchPlaceholder: String { pick("Buscar alimento", "Search food") }
    static var foodsAll: String { pick("Todos", "All") }
    static var foodsCreateFood: String { pick("Cadastrar alimento", "Create food") }
    static var foodsEmptyFamilyTitle: String { pick("A família ainda não cadastrou alimentos", "The family hasn't created any foods yet") }
    static var foodsEmptyFamilyBody: String { pick("Busque no catálogo base ou cadastre um alimento com os valores do rótulo.", "Search the base catalog or create a food with the values on the label.") }
    static var foodsLiquidHint: String { pick("líquido, medido em mililitros", "liquid, measured in milliliters") }
    static var foodsSourceBaseVerified: String { pick("Fonte: catálogo base (USDA FoodData Central, domínio público), conferido pela equipe.", "Source: base catalog (USDA FoodData Central, public domain), reviewed by our team.") }
    static var foodsSourceOff: String { pick("Fonte: Open Food Facts (ODbL).", "Source: Open Food Facts (ODbL).") }
    static var foodsSourceOffVerified: String { pick("Fonte: Open Food Facts (ODbL), conferido pela equipe.", "Source: Open Food Facts (ODbL), reviewed by our team.") }
    static var foodsSourceBase: String { pick("Fonte: USDA FoodData Central (domínio público).", "Source: USDA FoodData Central (public domain).") }
    static var foodsBaseReadOnly: String { pick("Alimentos do catálogo base não podem ser alterados. Adicione à família para usar com as suas medidas e marcar alérgenos.", "Base catalog foods can't be changed. Add it to the family to use your own measures and mark allergens.") }
    static var foodsAddToFamily: String { pick("Adicionar ao catálogo da família", "Add to the family catalog") }
    static var foodsAlreadyInFamily: String { pick("Já está no catálogo da família", "Already in the family catalog") }
    static func foodsAddedToFamily(_ name: String) -> String { pick("\(name) agora é da família.", "\(name) is now a family food.") }
    static func foodsCreatedBy(_ member: String, _ date: String) -> String { pick("cadastrado por \(member) em \(date)", "created by \(member) on \(date)") }
    static var foodsOtherNutrientsMissing: String { pick("Outros nutrientes não informados.", "Other nutrients not provided.") }
    static var foodsAllergensAndDiets: String { pick("Alérgenos e dietas", "Allergens and diets") }
    static var foodsMeasures: String { pick("Medidas", "Measures") }
    static var foodsCategory: String { pick("Categoria", "Category") }
    static var foodsPer100g: String { pick("Por 100 g", "Per 100 g") }
    static var foodsPerLabelServing: String { pick("Por porção do rótulo", "Per label serving") }
    static var foodsSolid: String { pick("Sólido (g)", "Solid (g)") }
    static var foodsLiquid: String { pick("Líquido (mL)", "Liquid (mL)") }
    static var foodsOtherNutrientsOptional: String { pick("Outros nutrientes (opcional)", "Other nutrients (optional)") }
    static var foodsHowToEnter: String { pick("Como informar os valores", "How to enter the values") }
    static var foodsLabelServing: String { pick("Porção do rótulo", "Label serving") }
    static var foodsServingName: String { pick("Nome da porção", "Serving name") }
    static func foodsStoredPer100(_ kcal: String, _ measure: String) -> String { pick("O app guarda por 100 g (\(kcal) kcal) e cria a medida “\(measure)”.", "The app stores it per 100 g (\(kcal) kcal) and creates the measure “\(measure)”.") }
    static func foodsMeasuresOf(_ name: String) -> String { pick("Medidas do \(name). Gramas sempre existem.", "Measures of \(name). Grams are always available.") }
    static var foodsNewMeasure: String { pick("Nova medida", "New measure") }
    static var foodsEqualsTo: String { pick("Equivale a", "Equals") }
    static var foodsAddMeasure: String { pick("Adicionar medida", "Add measure") }
    static func foodsAllergensHint(_ name: String) -> String { pick("Marque o que o \(name) contém. Os avisos de restrição usam esta lista.", "Mark what \(name) contains. Restriction warnings use this list.") }
    static var foodsContainsHeading: String { pick("Contém", "Contains") }
    static var foodsFitsDiets: String { pick("Serve para as dietas", "Fits the diets") }
    static func foodsDietNo(_ allergens: String) -> String { pick("Não: contém \(allergens)", "No: contains \(allergens)") }
    static var foodsDeleteBody: String { pick("Ele sai da busca da família. Os registros do diário e as receitas que já o usam guardam os valores e não mudam.", "It leaves the family's search. Diary entries and recipes that already use it keep their values and don't change.") }
    static var diaryRemaining: String { pick("Restam", "Remaining") }
    static var diaryAbove: String { pick("Acima", "Over") }
    static var diaryConsumed: String { pick("Consumido", "Eaten") }
    static func diaryConsumedOf(_ consumed: String, _ target: String) -> String { pick("Consumido \(consumed) de \(target) kcal", "\(consumed) of \(target) kcal eaten") }
    static var diaryTarget: String { pick("Meta", "Target") }
    static var diaryDaySummary: String { pick("Resumo do dia", "Day summary") }
    static var diaryAdjustTarget: String { pick("Ajustar meta", "Adjust target") }
    static func diaryRecommendedRange(_ min: String, _ max: String) -> String { pick("Recomendado \(min) a \(max) kcal", "Recommended \(min) to \(max) kcal") }
    static func diaryRecommendedUpTo(_ max: String) -> String { pick("Recomendado até \(max) kcal", "Recommended up to \(max) kcal") }
    static var diaryWithinRange: String { pick("Dentro da faixa", "Within range") }
    static var diaryBelowRange: String { pick("Abaixo da faixa", "Below range") }
    static var diaryAboveRange: String { pick("Acima da faixa", "Above range") }
    static var diaryCopyFromOtherDay: String { pick("Copiar de outro dia", "Copy from another day") }
    static var diaryFromMenu: String { pick("do cardápio", "from the menu") }
    static var diaryOnTheMenu: String { pick("No cardápio", "On the menu") }
    static func diaryPlannedSheetTitle(_ meal: String) -> String { pick("Registrar \(meal)", "Log \(meal)") }
    static var diaryLogAll: String { pick("Registrar tudo", "Log all") }
    static func diaryFromMenuItem(_ kcal: String) -> String { pick("Do cardápio · \(kcal) kcal", "From the menu · \(kcal) kcal") }
    static func diaryInsteadOf(_ name: String, _ kcal: String) -> String { pick("No lugar de \(name) · \(kcal) kcal", "Instead of \(name) · \(kcal) kcal") }
    static var diaryServingsInvalid: String { pick("Informe de 0,25 a 3 porções, de 0,25 em 0,25.", "Enter 0.25 to 3 servings, in steps of 0.25.") }
    static var diarySwap: String { pick("Trocar", "Swap") }
    static func diarySwapFor(_ name: String) -> String { pick("Trocar \(name)", "Swap \(name)") }
    static var diarySwapSuggested: String { pick("Quantidade sugerida para manter as calorias. Você pode mudar.", "Suggested quantity to keep the calories. You can change it.") }
    static var diaryAtePlanned: String { pick("Comi o planejado", "I ate what was planned") }
    static var diaryPreviousDay: String { pick("Dia anterior", "Previous day") }
    static var diaryNextDay: String { pick("Próximo dia", "Next day") }
    static var diaryAddTo: String { pick("Adicionar em", "Add to") }
    static var diaryNow: String { pick("Agora", "Now") }
    static var diaryExercise: String { pick("Exercício", "Exercise") }
    static var diaryExerciseHint: String { pick("Registro rápido de treino, na área de saúde", "Quick workout log, in the health area") }
    static var diaryCalorieSplit: String { pick("Distribuição das calorias", "Calorie split") }
    static var diaryItems: String { pick("Itens", "Items") }
    static var diaryMealNutrients: String { pick("Nutrientes da refeição", "Meal nutrients") }
    static func diaryPartialItems(_ count: String) -> String { pick("* Parcial: \(count) item sem este dado", "* Partial: \(count) item without this data") }
    static func diaryPartialItemsMany(_ count: String) -> String { pick("* Parcial: \(count) itens sem este dado", "* Partial: \(count) items without this data") }
    static func diaryPartialItemOf(_ nutrients: String) -> String { pick("* Parcial: 1 item sem \(nutrients)", "* Partial: 1 item without \(nutrients)") }
    static func diaryPartialItemsOf(_ count: String, _ nutrients: String) -> String { pick("* Parcial: \(count) itens sem \(nutrients)", "* Partial: \(count) items without \(nutrients)") }
    static func diaryPartialItemsFamilyFood(_ count: String, _ name: String) -> String { pick("* Parcial: \(count) item sem este dado (\(name), cadastrada pela família só com calorias e macros).", "* Partial: \(count) item without this data (\(name), created by the family with calories and macros only).") }
    static var diaryAddToMeal: String { pick("Adicionar à refeição", "Add to meal") }
    static var diaryCopyToOtherDay: String { pick("Copiar para outro dia", "Copy to another day") }
    static var diaryMealTotal: String { pick("Total da refeição", "Meal total") }
    static func diaryMealOfRecommended(_ kcal: String, _ max: String) -> String { pick("\(kcal) de até \(max) kcal recomendadas", "\(kcal) of up to \(max) recommended kcal") }
    static var diaryEditEntryHint: String { pick("Alterar quantidade, medida ou refeição", "Change amount, measure or meal") }
    static var diaryViewFood: String { pick("Ver o alimento", "View the food") }
    static var diaryRemove: String { pick("Remover", "Remove") }
    static var diaryEditEntry: String { pick("Alterar registro", "Edit entry") }
    static func diaryLoggedByAt(_ member: String, _ time: String) -> String { pick("registrado por \(member) às \(time)", "logged by \(member) at \(time)") }
    static func diaryMemberLogged(_ member: String) -> String { pick("\(member) registrou", "logged by \(member)") }
    static var diaryQuantity: String { pick("Quantidade", "Amount") }
    static var diaryItemRemoved: String { pick("Item removido.", "Item removed.") }
    static func diaryPlannedLogged(_ meal: String, _ recipe: String, _ portion: String) -> String { pick("\(meal) registrado: \(recipe), \(portion).", "\(meal) logged: \(recipe), \(portion).") }
    static func diaryCopyToTitle(_ meal: String) -> String { pick("Copiar para o \(meal) de hoje", "Copy to today's \(meal)") }
    static var diaryCopyHint: String { pick("Escolha o dia e a refeição de origem. Os itens são somados aos que já existem.", "Choose the source day and meal. The items are added to the ones already there.") }
    static var diaryPickAnotherDate: String { pick("Escolher outra data", "Choose another date") }
    static func diaryCopiedCount(_ count: String, _ meal: String) -> String { pick("\(count) itens copiados para o \(meal).", "\(count) items copied to \(meal).") }
    static func diaryCopiedCountOne(_ meal: String) -> String { pick("1 item copiado para o \(meal).", "1 item copied to \(meal).") }
    static var diaryEstimated: String { pick("Estimado", "Estimated") }
    static var diaryPlannedBanner: String { pick("Planejado no cardápio. Consumo estimado se seguir o planejado.", "Planned on the menu. Estimated intake if you follow the plan.") }
    static var diaryNoMenuForDay: String { pick("Ainda não há cardápio para este dia.", "There's no menu for this day yet.") }
    static var diaryViewMenu: String { pick("Ver o cardápio", "View the menu") }
    static var diaryNutrientsToday: String { pick("Nutrientes de hoje", "Today's nutrients") }
    static var diaryValuesFrozen: String { pick("Valores de cada registro guardados na hora de registrar.", "Each entry's values are saved when it is logged.") }
    static func diaryOtherAdultBanner(_ name: String) -> String { pick("Diário da \(name). Adultos da família veem e registram no diário uns dos outros; cada registro guarda quem fez.", "\(name)'s diary. Adults in the family see and log in each other's diaries; each entry keeps who made it.") }
    static func diaryDependentBanner(_ name: String) -> String { pick("Diário da \(name). Todo adulto da família é responsável por ela e pode registrar o que ela comeu.", "\(name)'s diary. Every adult in the family is responsible for them and can log what they ate.") }
    static var diarySetTargetHint: String { pick("Defina uma meta para ver quanto falta.", "Set a target to see how much is left.") }
    static var diarySetTarget: String { pick("Definir meta", "Set target") }
    static func diaryAllergyNote(_ name: String, _ allergen: String, _ member: String) -> String { pick("\(name): Contém \(allergen), que está nas alergias de \(member). O aviso apareceu ao registrar e não bloqueou.", "\(name): Contains \(allergen), which is one of \(member)'s allergies. The warning showed when logging and didn't block it.") }
    static func diaryAllergyWarning(_ allergen: String, _ member: String) -> String { pick("Contém \(allergen), que está nas alergias de \(member)", "Contains \(allergen), which is one of \(member)'s allergies") }
    static var diaryOfflineBanner: String { pick("Sem conexão. Você vê o diário guardado neste aparelho; para registrar ou alterar, conecte-se.", "You're offline. You see the diary saved on this device; connect to log or change.") }
    static var diaryCopyMealFromOtherDay: String { pick("Copiar refeição de outro dia", "Copy a meal from another day") }
    static var targetsTitle: String { pick("Meta nutricional", "Nutrition target") }
    static var restrictionsTitle: String { pick("Dieta e alergias", "Diet and allergies") }
    static var targetsDaily: String { pick("Meta diária", "Daily target") }
    static func targetsFromWeightGoal(_ goal: String) -> String { pick("Seu objetivo de peso: “\(goal)”.", "Your weight goal: “\(goal)”.") }
    static func targetsDefinedByPercentSuggested(_ date: String, _ goal: String) -> String { pick("Definida por calorias e %. Sugerida em \(date) a partir do objetivo “\(goal)”.", "Set by calories and %. Suggested on \(date) from the goal “\(goal)”.") }
    static var targetsWhoSees: String { pick("Quem vê", "Who can see") }
    static var targetsWhoSeesBody: String { pick("Os adultos da família veem e alteram as metas uns dos outros. Os dependentes veem só a própria.", "Adults in the family see and change each other's targets. Dependents only see their own.") }
    static var targetsChange: String { pick("Alterar a meta", "Change the target") }
    static var targetsCalculateSuggested: String { pick("Calcular uma meta sugerida", "Calculate a suggested target") }
    static var targetsDailyFoods: String { pick("Alimentos do dia a dia", "Daily foods") }
    static func targetsDailyFoodsOne(_ kcal: String) -> String { pick("1 alimento · \(kcal) kcal por dia", "1 food · \(kcal) kcal per day") }
    static func targetsDailyFoodsCount(_ count: String, _ kcal: String) -> String { pick("\(count) alimentos · \(kcal) kcal por dia", "\(count) foods · \(kcal) kcal per day") }
    static var targetsDailyFoodsNote: String { pick("O que você come todo dia fora das refeições do cardápio. O cardápio desconta essas calorias da sua meta.", "What you eat every day outside the menu's meals. The menu takes these calories off your target.") }
    static func targetsDailyFoodsNoteOf(_ name: String) -> String { pick("O que \(name) come todo dia fora das refeições do cardápio. O cardápio desconta essas calorias da meta.", "What \(name) eats every day outside the menu's meals. The menu takes these calories off the target.") }
    static var targetsCompositeFood: String { pick("alimento composto", "composite food") }
    static var targetsErrorTooManyDailyFoods: String { pick("A lista aceita até 20 alimentos.", "The list takes up to 20 foods.") }
    static var targetsHistory: String { pick("Histórico de alterações", "Change history") }
    static var targetsRemove: String { pick("Remover a meta", "Remove the target") }
    static var targetsEmptyTitle: String { pick("Você ainda não tem meta", "You don't have a target yet") }
    static var targetsEmptyBody: String { pick("Com uma meta, o diário mostra quanto falta e o cardápio calcula as suas porções.", "With a target, the diary shows how much is left and the menu calculates your servings.") }
    static var targetsSetInGrams: String { pick("Definir em gramas", "Set in grams") }
    static var targetsCalculateSuggestion: String { pick("Calcular uma sugestão", "Calculate a suggestion") }
    static var targetsEditTitle: String { pick("Alterar meta", "Change target") }
    static var targetsModeGrams: String { pick("Gramas", "Grams") }
    static var targetsModePercent: String { pick("Calorias e %", "Calories and %") }
    static func targetsTotalKcal(_ kcal: String) -> String { pick("Total: \(kcal) kcal (4 kcal por g de carboidrato e proteína, 9 de gordura).", "Total: \(kcal) kcal (4 kcal per g of carbs and protein, 9 of fat).") }
    static var targetsHowToSet: String { pick("Como definir", "How to set") }
    static var targetsKcalPerDayField: String { pick("Calorias por dia", "Calories per day") }
    static func targetsSum100(_ carbs: String, _ protein: String, _ fat: String) -> String { pick("Soma 100%. Em gramas: \(carbs) g · \(protein) g · \(fat) g.", "Adds up to 100%. In grams: \(carbs) g · \(protein) g · \(fat) g.") }
    static func targetsRestoreSplit(_ split: String) -> String { pick("Restaurar a distribuição do objetivo (\(split))", "Restore the goal's split (\(split))") }
    static var targetsCalculateTitle: String { pick("Calcular meta", "Calculate target") }
    static var targetsSuggestionIntro: String { pick("A sugestão usa o seu objetivo de peso da área de saúde e o que estiver no perfil. Ela é um ponto de partida, não uma orientação profissional.", "The suggestion uses your weight goal from the health area and what's in your profile. It's a starting point, not professional advice.") }
    static var targetsGoal: String { pick("Objetivo", "Goal") }
    static var targetsPacePerWeek: String { pick("Ritmo por semana", "Pace per week") }
    static func targetsPaceOfWeight(_ percent: String) -> String { pick("\(percent)% do peso", "\(percent)% of body weight") }
    static func targetsRecommendedPace(_ percent: String) -> String { pick("\(percent)% do peso por semana é o ritmo recomendado.", "\(percent)% of body weight per week is the recommended pace.") }
    static var targetsRestingEnergy: String { pick("Gasto em repouso", "Resting energy") }
    static var targetsFromProfile: String { pick("Calcular pelo perfil", "Calculate from profile") }
    static var targetsFromProfileHint: String { pick("Peso, altura, idade e sexo do perfil de saúde.", "Weight, height, age and sex from the health profile.") }
    static var targetsEnterResting: String { pick("Informar meu gasto em repouso", "Enter my resting energy") }
    static var targetsEnterRestingHint: String { pick("Por exemplo, de um exame ou de um profissional.", "For example, from a test or a professional.") }
    static var targetsActivityLevel: String { pick("Nível de atividade", "Activity level") }
    static func targetsEstimate(_ total: String, _ resting: String, _ factor: String, _ level: String, _ deficit: String, _ pace: String, _ weight: String, _ perWeek: String, _ unit: String) -> String { pick("Gasto estimado \(total) kcal por dia (\(resting) em repouso × \(factor), \(level)), menos \(deficit) kcal pelo ritmo (\(pace)% de \(weight) \(unit) = \(perWeek) \(unit) por semana)", "Estimated energy use \(total) kcal a day (\(resting) at rest × \(factor), \(level)), minus \(deficit) kcal for the pace (\(pace)% of \(weight) \(unit) = \(perWeek) \(unit) a week)") }
    static var targetsSuggested: String { pick("Meta sugerida", "Suggested target") }
    static var targetsKcalPerDay: String { pick("kcal por dia", "kcal a day") }
    static var targetsUseThis: String { pick("Usar esta meta", "Use this target") }
    static func targetsStaleBanner(_ date: String, _ oldWeight: String, _ newWeight: String, _ unit: String) -> String { pick("Sua meta sugerida usou o peso de \(date) (\(oldWeight) \(unit)). Hoje o registro é \(newWeight) \(unit). Quer recalcular?", "Your suggested target used your weight from \(date) (\(oldWeight) \(unit)). Today's record is \(newWeight) \(unit). Recalculate?") }
    static var targetsRecalculate: String { pick("Recalcular", "Recalculate") }
    static var targetsKeep: String { pick("Manter", "Keep") }
    static func targetsDependentBanner(_ name: String) -> String { pick("Meta da \(name). Todo adulto da família é responsável por ela. O My Family Pal não substitui a orientação de um pediatra ou nutricionista.", "\(name)'s target. Every adult in the family is responsible for them. My Family Pal doesn't replace the guidance of a pediatrician or dietitian.") }
    static var targetsDependentNoSuggestion: String { pick("Para dependentes o app não calcula sugestão: a meta é a que um adulto da família definir.", "For dependents the app doesn't calculate a suggestion: the target is whatever an adult in the family sets.") }
    static func targetsOtherAdultBanner(_ name: String) -> String { pick("Meta da \(name). Adultos da família podem alterar as metas uns dos outros; a \(name) vê quem alterou.", "\(name)'s target. Adults in the family can change each other's targets; \(name) sees who changed it.") }
    static func targetsChangeOf(_ name: String) -> String { pick("Alterar a meta da \(name)", "Change \(name)'s target") }
    static var targetsHistoryTitle: String { pick("Histórico da meta", "Target history") }
    static var targetsSuggestedByGoal: String { pick("sugerida pelo objetivo", "suggested from the goal") }
    static func targetsCreated(_ carbs: String, _ protein: String, _ fat: String) -> String { pick("Meta criada: \(carbs) g C · \(protein) g P · \(fat) g G", "Target created: \(carbs) g C · \(protein) g P · \(fat) g F") }
    static var targetsRemoveTitle: String { pick("Remover a sua meta?", "Remove your target?") }
    static var targetsRemoveBody: String { pick("O diário passa a mostrar só o consumido, e o cardápio usa 1 porção para você. O histórico continua guardado.", "The diary will show only what you ate, and the menu uses 1 serving for you. The history is kept.") }
    static var targetsSumNot100: String { pick("Ajuste para somar 100%", "Adjust to add up to 100%") }
    static var restrictionsDiet: String { pick("Dieta", "Diet") }
    static var restrictionsNoDiet: String { pick("Sem dieta específica", "No specific diet") }
    static var restrictionsChange: String { pick("Alterar", "Change") }
    static var restrictionsAllergiesAndIntolerances: String { pick("Alergias e intolerâncias", "Allergies and intolerances") }
    static var restrictionsExplain: String { pick("O cardápio evita o que não combina com as suas restrições, e o diário, as receitas e os alimentos mostram um aviso. O aviso não impede registrar.", "The menu avoids what doesn't fit your restrictions, and the diary, recipes and foods show a warning. The warning doesn't stop you from logging.") }
    static var restrictionsVegetarianHint: String { pick("Sem carnes e peixes.", "No meat or fish.") }
    static var restrictionsVeganHint: String { pick("Sem nenhum alimento de origem animal.", "No food of animal origin.") }
    static var restrictionsPescatarianHint: String { pick("Sem carnes; peixes e frutos do mar sim.", "No meat; fish and seafood are fine.") }
    static var restrictionsAllergies: String { pick("Alergias", "Allergies") }
    static var restrictionsIntolerances: String { pick("Intolerâncias", "Intolerances") }
    static var restrictionsSaved: String { pick("Restrições salvas. O próximo cardápio já considera.", "Restrictions saved. The next menu already takes them into account.") }
    static func restrictionsDependentBanner(_ name: String) -> String { pick("Restrições da \(name). Todo adulto da família é responsável por ela e pode alterar.", "\(name)'s restrictions. Every adult in the family is responsible for them and can change them.") }
    static var recipesLunchAndDinner: String { pick("Almoço e jantar", "Lunch and dinner") }
    static var recipesSnacks: String { pick("Lanches", "Snacks") }
    static var recipesIngredients: String { pick("Ingredientes", "Ingredients") }
    static var recipesYieldField: String { pick("Rende (porções)", "Makes (servings)") }
    static var recipesAddIngredient: String { pick("Adicionar ingrediente", "Add ingredient") }
    static var recipesIngredient: String { pick("Ingrediente", "Ingredient") }
    static func menuRestrictionsUnread(_ member: String) -> String { pick("Não foi possível ler as restrições de \(member).", "We couldn't read \(member)'s restrictions.") }
    static var menuRestrictionsUnreadAll: String { pick("Não foi possível ler as restrições de todos.", "We couldn't read everyone's restrictions.") }
    static func menuRestrictionsUnreadMany(_ members: String) -> String { pick("Não foi possível ler as restrições de \(members).", "We couldn't read the restrictions of \(members).") }
    static var nutritionUnitOz: String { pick("oz", "oz") }
    static var nutritionUnitFlOz: String { pick("fl oz", "fl oz") }
    static var nutritionOunces: String { pick("onças", "ounces") }
    static var nutritionFluidOunces: String { pick("onças fluidas", "fluid ounces") }
    static var nutritionServing: String { pick("porção", "serving") }
    static var nutritionServings: String { pick("porções", "servings") }
    static var diaryPlanned: String { pick("Planejado", "Planned") }
    static var targetsAdjust: String { pick("Ajustar", "Adjust") }
    static var foodsErrorNameRequired: String { pick("Digite o nome do alimento, até 80 caracteres.", "Enter the food name, up to 80 characters.") }
    static var foodsErrorMacroRequired: String { pick("Informe o valor em gramas.", "Enter the amount in grams.") }
    static var foodsErrorMacrosOver100: String { pick("Proteína, carboidrato e gordura somam no máximo 100 g a cada 100 g.", "Protein, carbs and fat add up to at most 100 g per 100 g.") }
    static var foodsErrorPositive: String { pick("Use um valor maior que 0.", "Use a value greater than 0.") }
    static var foodsErrorBarcode: String { pick("O código de barras tem de 8 a 14 números.", "A barcode has 8 to 14 digits.") }
    static var foodsErrorBarcodeTaken: String { pick("Este código de barras já está num alimento da família.", "This barcode is already on a family food.") }
    static var foodsSaved: String { pick("Alimento salvo.", "Food saved.") }
    static var foodsDeleted: String { pick("Alimento excluído.", "Food deleted.") }
    static var foodsMeasureAdded: String { pick("Medida adicionada.", "Measure added.") }
    static var foodsAllergensSaved: String { pick("Alérgenos e dietas salvos.", "Allergens and diets saved.") }
    static var foodsMenuMeals: String { pick("Usar ao gerar o cardápio", "Use when generating the menu") }
    static var foodsMenuMealsNone: String { pick("Não usado", "Not used") }
    static var foodsMenuMealsTitle: String { pick("Usar no cardápio", "Use on the menu") }
    static func foodsMenuMealsHint(_ name: String) -> String { pick("O cardápio pode sugerir \(name) nas refeições marcadas, na medida padrão. Sem nenhuma marcada, ele só entra pelo diário.", "The menu can suggest \(name) in the marked meals, in the default measure. With none marked, it only goes in through the diary.") }
    static var foodsMenuMealsSaved: String { pick("Refeições do cardápio salvas.", "Menu meals saved.") }
    static var foodsByIngredients: String { pick("Pelos ingredientes", "By ingredients") }
    static func foodsCompositeServingHelp(_ amount: String) -> String { pick("A porção é a soma dos ingredientes: \(amount).", "The serving is the sum of the ingredients: \(amount).") }
    static func foodsCompositeServingsHelp(_ total: String, _ count: String, _ amount: String) -> String { pick("Cada porção é a soma dos ingredientes (\(total)) dividida por \(count): \(amount).", "Each serving is the sum of the ingredients (\(total)) divided by \(count): \(amount).") }
    static func foodsCompositeServing(_ serving: String, _ amount: String) -> String { pick("\(serving) (\(amount))", "\(serving) (\(amount))") }
    static func foodsMacrosLine(_ carbs: String, _ protein: String, _ fat: String) -> String { pick("Carboidrato \(carbs) g · Proteína \(protein) g · Gordura \(fat) g", "Carbs \(carbs) g · Protein \(protein) g · Fat \(fat) g") }
    static func foodsRemoveIngredient(_ name: String) -> String { pick("Tirar \(name)", "Remove \(name)") }
    static var foodsDuplicateIngredient: String { pick("Este alimento já está nos ingredientes.", "This food is already one of the ingredients.") }
    static var foodsErrorServingNameRequired: String { pick("Informe o nome da porção.", "Enter the serving name.") }
    static var foodsErrorServingTooLarge: String { pick("Os ingredientes podem somar no máximo 5 kg.", "The ingredients can add up to at most 5 kg.") }
    static var foodsErrorCompositeCycle: String { pick("Um alimento não pode ser feito dele mesmo.", "A food cannot be made of itself.") }
    static var foodsErrorCompositeFood: String { pick("Os valores e os alérgenos deste alimento vêm dos ingredientes dele.", "The values and allergens of this food come from its ingredients.") }
    static func foodsErrorInComposites(_ names: String) -> String { pick("Este alimento é ingrediente de \(names). Tire-o de lá antes de excluir.", "This food is an ingredient of \(names). Take it out before deleting.") }
    static var foodsEditFood: String { pick("Editar alimento", "Edit food") }
    static var foodsDietBadgeVegan: String { pick("Vegano", "Vegan") }
    static var foodsDietBadgeVegetarian: String { pick("Vegetariano", "Vegetarian") }
    static func foodsMeasureLine(_ quantity: String, _ measure: String) -> String { pick("\(quantity) \(measure)", "\(quantity) \(measure)") }
    static var foodsUnitLabel: String { pick("Unidade", "Unit") }
    static func foodsMeasureEquals(_ measure: String, _ amount: String) -> String { pick("\(measure) = \(amount)", "\(measure) = \(amount)") }
    static var foodsNotFound: String { pick("Este alimento não está mais no catálogo.", "This food is no longer in the catalog.") }
    static var foodsLoadMore: String { pick("Carregar mais", "Load more") }
    static var foodsErrorAdultRequired: String { pick("Só um adulto da família pode mudar o catálogo.", "Only an adult in the family can change the catalog.") }
    static var foodsErrorTooManyMeasures: String { pick("Este alimento já tem 20 medidas, o máximo permitido.", "This food already has 20 measures, the most allowed.") }
    static var foodsErrorMeasureExists: String { pick("Este alimento já tem essa medida.", "This food already has this measure.") }
    static var foodsErrorBaseFoodInactive: String { pick("Este item saiu do catálogo base e não pode mais ser adicionado.", "This item left the base catalog and can no longer be added.") }
    static var foodsErrorConcurrent: String { pick("Alguém mudou este alimento ao mesmo tempo. Tente de novo.", "Someone changed this food at the same time. Try again.") }
    static var foodsErrorGeneric: String { pick("Não foi possível concluir. Tente de novo.", "Couldn't finish. Try again.") }
    static func foodsCarbsShort(_ grams: String) -> String { pick("C \(grams) g", "C \(grams) g") }
    static func foodsProteinShort(_ grams: String) -> String { pick("P \(grams) g", "P \(grams) g") }
    static func foodsFatShort(_ grams: String) -> String { pick("G \(grams) g", "F \(grams) g") }
    static func foodsItemMeta(_ measure: String, _ amount: String, _ kcal: String) -> String { pick("\(measure) · \(amount) · \(kcal) kcal", "\(measure) · \(amount) · \(kcal) kcal") }
    static func foodsMeasureWithAmount(_ measure: String, _ amount: String) -> String { pick("\(measure) · \(amount)", "\(measure) · \(amount)") }
    static func foodsDetailNoteBase(_ category: String) -> String { pick("\(category) · catálogo base", "\(category) · base catalog") }
    static func foodsDetailNoteFamily(_ category: String, _ createdBy: String) -> String { pick("\(category) · \(createdBy)", "\(category) · \(createdBy)") }
    static var foodsErrorMeasureName: String { pick("Dê um nome à medida personalizada.", "Give the custom measure a name.") }
    static func foodsBarcodeLine(_ code: String) -> String { pick("Código de barras \(code)", "Barcode \(code)") }
    static var diaryKcalToday: String { pick("kcal hoje", "kcal today") }
    static func diaryDietWarning(_ diet: String, _ member: String) -> String { pick("Não combina com a dieta \(diet) de \(member)", "Doesn't fit \(member)'s \(diet) diet") }
    static var diaryDate: String { pick("Data", "Date") }
    static var diaryCopyTo: String { pick("Copiar", "Copy") }
    static func diaryEntryLoggedBy(_ meal: String, _ member: String, _ time: String) -> String { pick("\(meal) · registrado por \(member) às \(time)", "\(meal) · logged by \(member) at \(time)") }
    static var diaryYouLower: String { pick("você", "you") }
    static func diaryServingsCount(_ count: String) -> String { pick("\(count) porções", "\(count) servings") }
    static var diaryOneServing: String { pick("1 porção", "1 serving") }
    static var diaryEntryRestored: String { pick("Item restaurado.", "Item restored.") }
    static func addFoodLoggedOne(_ name: String, _ meal: String) -> String { pick("\(name) registrado no \(meal).", "\(name) logged in \(meal).") }
    static var addFoodQuickLimit: String { pick("Informe de 1 a 5.000 kcal.", "Enter 1 to 5,000 kcal.") }
    static var addFoodMacroLimit: String { pick("Até 500 g.", "Up to 500 g.") }
    static func addFoodMacrosAbove(_ n: String) -> String { pick("Pelos macros, seriam cerca de \(n) kcal. Vale o que você informou.", "From the macros, it would be about \(n) kcal. Your number counts.") }
    static func addFoodNotLoggedRestriction(_ name: String) -> String { pick("\(name) não foi registrado: confira a restrição antes.", "\(name) was not logged: check the restriction first.") }
    static func addFoodNotLoggedRestrictionCount(_ count: String) -> String { pick("Os \(count) itens não foram registrados: confira as restrições antes.", "The \(count) items were not logged: check the restrictions first.") }
    static func addFoodNotLogged(_ name: String) -> String { pick("Não foi possível registrar \(name). Tente de novo.", "We couldn't log \(name). Try again.") }
    static func addFoodNotLoggedCount(_ count: String) -> String { pick("Não foi possível registrar os \(count) itens. Tente de novo.", "We couldn't log the \(count) items. Try again.") }
    static var addFoodQuantityInvalid: String { pick("Informe uma quantidade maior que 0.", "Enter a quantity greater than 0.") }
    static var addFoodQuantityTooLarge: String { pick("Informe uma quantidade menor.", "Enter a smaller quantity.") }
    static func diaryRestrictionsUncheckedTitle(_ member: String) -> String { pick("Não foi possível conferir as restrições de \(member)", "We couldn't check \(member)'s restrictions") }
    static func diaryDishGoneConfirm(_ dish: String) -> String { pick("\(dish) não está mais no catálogo. O aviso não impede: registrar mesmo assim?", "\(dish) is no longer in the catalog. The warning doesn't stop you: log it anyway?") }
    static var nutritionUnmarkFavorite: String { pick("Tirar dos favoritos", "Remove from favorites") }
    static var targetsGramsInvalid: String { pick("Use gramas inteiros: até 500 g de proteína, 1.000 g de carboidrato e 400 g de gordura.", "Use whole grams: up to 500 g of protein, 1,000 g of carbs and 400 g of fat.") }
    static var targetsMacroRequired: String { pick("Preencha pelo menos um macro.", "Fill in at least one macro.") }
    static var targetsKcalInvalid: String { pick("Informe de 800 a 6.000 kcal.", "Enter 800 to 6,000 kcal.") }
    static var targetsRemoved: String { pick("Meta removida.", "Target removed.") }
    static var targetsSaved: String { pick("Meta salva.", "Target saved.") }
    static var targetsRemovedEntry: String { pick("Meta removida", "Target removed") }
    static func targetsChangedBy(_ date: String, _ member: String) -> String { pick("\(date) · \(member)", "\(date) · \(member)") }
    static func diaryMacroOf(_ macro: String, _ consumed: String, _ target: String) -> String { pick("\(macro): \(consumed) de \(target) g", "\(macro): \(consumed) of \(target) g") }
    static func diaryKcalOf(_ consumed: String, _ target: String) -> String { pick("\(consumed) de \(target) kcal", "\(consumed) of \(target) kcal") }
    static func diaryPlannedForYou(_ amount: String) -> String { pick("No cardápio para você: \(amount)", "In the menu for you: \(amount)") }
    static func diaryPlannedForMember(_ member: String, _ amount: String) -> String { pick("No cardápio para \(member): \(amount)", "In the menu for \(member): \(amount)") }
    static var diaryOtherIngredients: String { pick("Outros ingredientes", "Other ingredients") }
    static var diaryIngredientMissing: String { pick("Faltou algum? Tire ou mude a quantidade.", "Missing one? Take it out or change the amount.") }
    static func diaryWithoutIngredients(_ names: String) -> String { pick("Sem \(names)", "Without \(names)") }
    static func diaryIngredientChanged(_ name: String) -> String { pick("\(name) em outra quantidade", "\(name) in another amount") }
    static func diaryIngredientsChanged(_ names: String) -> String { pick("\(names) com outra quantidade", "\(names) in other amounts") }
    static var diaryNotUsed: String { pick("Não usei", "Not used") }
    static func diaryAmountOfIngredient(_ food: String) -> String { pick("Quantidade de \(food)", "Amount of \(food)") }
    static var diaryOnlyThisEntry: String { pick("Muda só este registro. O cardápio e a receita ficam como estão.", "Changes only this entry. The menu and the recipe stay as they are.") }
    static var diaryBackToRecipe: String { pick("Voltar à receita", "Back to the recipe") }
    static var diaryKeepOneIngredient: String { pick("Fica pelo menos um ingrediente no prato.", "At least one ingredient stays in the dish.") }
    static var diaryUncheckDishInstead: String { pick("Fica pelo menos um ingrediente. Para não registrar o prato, desmarque o prato.", "At least one ingredient stays. To not log the dish, uncheck it.") }
    static var diaryMoreIngredient: String { pick("Mais 1 ingrediente", "1 more ingredient") }
    static func diaryMoreIngredients(_ count: String) -> String { pick("Mais \(count) ingredientes", "\(count) more ingredients") }
    static var nutritionFavorite: String { pick("Favorito", "Favorite") }
    static var targetsHealthNotice: String { pick("A meta é um ponto de partida e não substitui a orientação de um profissional de saúde.", "The target is a starting point and does not replace the guidance of a health professional.") }
    static func targetsLastChange(_ date: String, _ member: String) -> String { pick("Última alteração: \(date) · \(member)", "Last change: \(date) · \(member)") }
    static var restrictionsHealthNotice: String { pick("Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.", "Warnings depend on the data entered for each food and do not replace medical guidance.") }
    static var recipesServingsInvalid: String { pick("Informe de 1 a 50 porções.", "Enter 1 to 50 servings.") }
    static func recipesIngredientValues(_ amount: String, _ kcal: String, _ carbs: String, _ protein: String, _ fat: String) -> String { pick("\(amount) = \(kcal) kcal · C \(carbs) g · P \(protein) g · G \(fat) g", "\(amount) = \(kcal) kcal · C \(carbs) g · P \(protein) g · F \(fat) g") }
    static func recipesFoodLine(_ source: String, _ amount: String, _ kcal: String) -> String { pick("\(source) · \(amount) · \(kcal) kcal", "\(source) · \(amount) · \(kcal) kcal") }
    static var recipesFamilyCatalog: String { pick("Da família", "Family") }
    static var recipesChooseIngredient: String { pick("Escolha o ingrediente", "Choose the ingredient") }
    static func foodsErrorInRecipes(_ names: String) -> String { pick("Este alimento está nas receitas \(names). Tire-o delas antes de excluir.", "This food is in the recipes \(names). Take it out of them before deleting.") }
    static func menuDayGroup(_ when: String, _ day: String) -> String { pick("\(when), \(day)", "\(when), \(day)") }
    static func menuIncompatibleMeal(_ meals: String, _ meal: String) -> String { pick("A receita é de \(meals): a categoria não combina com o \(meal).", "The recipe is for \(meals): the category does not match \(meal).") }
    static var menuUseAnyway: String { pick("Usar mesmo assim", "Use anyway") }
    static var menuFewerWarnings: String { pick("Mostrar menos", "Show less") }
    static var menuFlexibleIngredients: String { pick("Ingredientes flexíveis", "Flexible ingredients") }
    static func menuInRecipe(_ amount: String) -> String { pick("Na receita: \(amount)", "In the recipe: \(amount)") }
    static func menuBarValue(_ amount: String, _ reference: String) -> String { pick("\(amount), na receita: \(reference)", "\(amount), in the recipe: \(reference)") }
    static func menuFoodInUnit(_ food: String, _ unit: String) -> String { pick("\(food), em \(unit)", "\(food), in \(unit)") }
    static var menuNotIncluded: String { pick("Não entra", "Left out") }
    static func menuKcalAmount(_ kcal: String) -> String { pick("\(kcal) kcal", "\(kcal) kcal") }
    static var shoppingTitle: String { pick("Lista de compras", "Shopping list") }
    static var healthUnitKg: String { pick("kg", "kg") }
    static var healthUnitLb: String { pick("lb", "lb") }
    static func goalsDefaultNameReach(_ value: String) -> String { pick("Chegar a \(value)", "Reach \(value)") }
    static var assessmentSex: String { pick("Sexo para a equação", "Sex for the formula") }
    static var assessmentMale: String { pick("Masculino", "Male") }
    static var assessmentFemale: String { pick("Feminino", "Female") }
    static var assessmentBirthDate: String { pick("Data de nascimento", "Date of birth") }
    static func targetsCurrentWeightField(_ unit: String) -> String { pick("Peso atual (\(unit))", "Current weight (\(unit))") }
    static var targetsCurrentWeightHint: String { pick("Vira um registro de peso na área de saúde.", "Becomes a weight record in the health area.") }
    static func targetsTargetWeightField(_ unit: String) -> String { pick("Peso alvo (\(unit))", "Target weight (\(unit))") }
    static var targetsTargetWeightHint: String { pick("Cria o objetivo de peso na área de saúde.", "Creates the weight goal in the health area.") }
    static func targetsPaceOption(_ percent: String, _ amount: String, _ unit: String) -> String { pick("\(percent)% do peso · \(amount) \(unit)", "\(percent)% of body weight · \(amount) \(unit)") }
    static var targetsRestingKcalField: String { pick("Gasto em repouso (kcal por dia)", "Resting energy (kcal a day)") }
    static var targetsProfileForCalculation: String { pick("Para a conta pelo perfil, o app precisa de altura, sexo e data de nascimento. O que você informar aqui fica no seu perfil de saúde.", "To calculate from the profile, the app needs height, sex and date of birth. What you enter here is kept in your health profile.") }
    static var targetsHeightField: String { pick("Altura (cm)", "Height (cm)") }
    static var targetsMissingProfile: String { pick("Sem esses dados, o cálculo não é feito. A meta manual continua disponível.", "Without this information, the calculation isn't done. You can still set the target by hand.") }
    static func targetsEstimateMaintain(_ total: String, _ resting: String, _ factor: String, _ level: String) -> String { pick("Gasto estimado \(total) kcal por dia (\(resting) em repouso × \(factor), \(level))", "Estimated energy use \(total) kcal a day (\(resting) at rest × \(factor), \(level))") }
    static func targetsEstimateGain(_ total: String, _ resting: String, _ factor: String, _ level: String, _ surplus: String, _ pace: String, _ weight: String, _ perWeek: String, _ unit: String) -> String { pick("Gasto estimado \(total) kcal por dia (\(resting) em repouso × \(factor), \(level)), mais \(surplus) kcal pelo ritmo (\(pace)% de \(weight) \(unit) = \(perWeek) \(unit) por semana)", "Estimated energy use \(total) kcal a day (\(resting) at rest × \(factor), \(level)), plus \(surplus) kcal for the pace (\(pace)% of \(weight) \(unit) = \(perWeek) \(unit) a week)") }
    static func targetsFloorApplied(_ floor: String) -> String { pick("O app não sugere menos que \(floor) kcal por dia. Com um ritmo menor, a conta fica acima desse piso.", "The app doesn't suggest less than \(floor) kcal a day. A slower pace keeps the calculation above this floor.") }
    static func targetsTargetNotBelow(_ weight: String, _ unit: String) -> String { pick("Para perder peso, o alvo precisa ser menor que o peso atual (\(weight) \(unit)).", "To lose weight, the target must be below your current weight (\(weight) \(unit)).") }
    static func targetsTargetNotAbove(_ weight: String, _ unit: String) -> String { pick("Para ganhar peso, o alvo precisa ser maior que o peso atual (\(weight) \(unit)).", "To gain weight, the target must be above your current weight (\(weight) \(unit)).") }
    static func addFoodMenuOverline(_ day: String) -> String { pick("Cardápio · \(day)", "Menu · \(day)") }
    static func addFoodAddTo(_ meal: String) -> String { pick("Adicionar ao \(meal)", "Add to \(meal)") }
    static func addFoodAddCount(_ count: String) -> String { pick("Adicionar \(count) itens", "Add \(count) items") }
    static var addFoodAddCountOne: String { pick("Adicionar 1 item", "Add 1 item") }
    static func addFoodStartingSummary(_ count: String, _ kcal: String) -> String { pick("Escolhidos: \(count) itens · \(kcal) kcal. O app calcula a quantidade de cada pessoa a partir destas.", "Selected: \(count) items · \(kcal) kcal. The app works out each person's amount from these.") }
    static func addFoodStartingSummaryOne(_ kcal: String) -> String { pick("Escolhido: 1 item · \(kcal) kcal. O app calcula a quantidade de cada pessoa a partir desta.", "Selected: 1 item · \(kcal) kcal. The app works out each person's amount from this one.") }
    static var addFoodStartingPortion: String { pick("Esta é a porção de partida. O app calcula quanto cabe na meta de cada pessoa.", "This is the starting portion. The app works out how much fits each person's target.") }
    static func addFoodUseListConfirm(_ total: String, _ meal: String) -> String { pick("O aviso não impede: usar os \(total) itens no \(meal) mesmo assim?", "The warning doesn't stop you: use the \(total) items for \(meal) anyway?") }
    static func addFoodUseConfirm(_ meal: String) -> String { pick("O aviso não impede: usar no \(meal) mesmo assim?", "The warning doesn't stop you: use it for \(meal) anyway?") }
    static var menuMealFull: String { pick("Uma refeição tem no máximo 10 itens.", "A meal can have up to 10 items.") }
    static func menuPlateMore(_ first: String, _ second: String, _ count: String) -> String { pick("\(first), \(second) e mais \(count)", "\(first), \(second) and \(count) more") }
}
