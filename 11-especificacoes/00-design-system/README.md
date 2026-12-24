---
id: ESP-DS
status: gerado
deriva_de: [05-design/design-system/componentes]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# Specs de implementação — design system

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Uma spec por componente do design system usado pelas telas dos módulos gerados, por plataforma: `:core:designsystem` (Android), `MFPDesignSystem` (iOS) e `@mfp/ui` (web-app, landing-page e web-admin-app). São pré-requisito das specs de tela e podem ser feitas em paralelo entre si.

Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar; ⛔ = componente ainda não aprovado no design.

| Componente | `app-android` | `app-ios` | `web-app` |
|---|---|---|---|
| Accordion | [EI](Accordion/app-android.md) | [EI](Accordion/app-ios.md) | [AT](Accordion/web-app.md) |
| ActionDock | [AT](ActionDock/app-android.md) | [AT](ActionDock/app-ios.md) | [OK](ActionDock/web-app.md) |
| Avatar | [EI](Avatar/app-android.md) | [EI](Avatar/app-ios.md) | [EI](Avatar/web-app.md) |
| Badge | [EI](Badge/app-android.md) | [EI](Badge/app-ios.md) | [EI](Badge/web-app.md) |
| Banner | [EI](Banner/app-android.md) | [EI](Banner/app-ios.md) | [EI](Banner/web-app.md) |
| BannerStack | [AF](BannerStack/app-android.md) | [AF](BannerStack/app-ios.md) | [AF](BannerStack/web-app.md) |
| Button | [EI](Button/app-android.md) | [EI](Button/app-ios.md) | [EI](Button/web-app.md) |
| Card | [AT](Card/app-android.md) | [AT](Card/app-ios.md) | [AT](Card/web-app.md) |
| ChatBubble | [AF](ChatBubble/app-android.md) | [AF](ChatBubble/app-ios.md) | [OK](ChatBubble/web-app.md) |
| Checkbox | [EI](Checkbox/app-android.md) | [EI](Checkbox/app-ios.md) | [EI](Checkbox/web-app.md) |
| Chip | [AF](Chip/app-android.md) | [AF](Chip/app-ios.md) | [AF](Chip/web-app.md) |
| Composer | [AF](Composer/app-android.md) | [AF](Composer/app-ios.md) | [OK](Composer/web-app.md) |
| ConfirmCard | [AF](ConfirmCard/app-android.md) | [AF](ConfirmCard/app-ios.md) | [OK](ConfirmCard/web-app.md) |
| ConsentBanner | [OB](ConsentBanner/app-android.md) | [OB](ConsentBanner/app-ios.md) | [AT](ConsentBanner/web-app.md) |
| DataTable |  |  | [AF](DataTable/web-app.md) |
| DatePicker | [AF](DatePicker/app-android.md) | [AF](DatePicker/app-ios.md) | [AF](DatePicker/web-app.md) |
| EmptyState | [EI](EmptyState/app-android.md) | [EI](EmptyState/app-ios.md) | [EI](EmptyState/web-app.md) |
| EnergySummary | [AF](EnergySummary/app-android.md) | [AF](EnergySummary/app-ios.md) | [AF](EnergySummary/web-app.md) |
| EnergySummaryCompact | [AF](EnergySummaryCompact/app-android.md) | [AF](EnergySummaryCompact/app-ios.md) | [AF](EnergySummaryCompact/web-app.md) |
| EventItem | [AF](EventItem/app-android.md) | [AF](EventItem/app-ios.md) | [AF](EventItem/web-app.md) |
| Fab | [AF](Fab/app-android.md) | [AF](Fab/app-ios.md) | [AF](Fab/web-app.md) |
| Field | [EI](Field/app-android.md) | [EI](Field/app-ios.md) | [EI](Field/web-app.md) |
| FoodItem | [AF](FoodItem/app-android.md) | [AF](FoodItem/app-ios.md) | [AF](FoodItem/web-app.md) |
| IconButton | [EI](IconButton/app-android.md) | [EI](IconButton/app-ios.md) | [EI](IconButton/web-app.md) |
| InlineConfirm |  |  | [AF](InlineConfirm/web-app.md) |
| ListItem | [EI](ListItem/app-android.md) | [EI](ListItem/app-ios.md) | [EI](ListItem/web-app.md) |
| MacroSplit | [AF](MacroSplit/app-android.md) | [AF](MacroSplit/app-ios.md) | [AF](MacroSplit/web-app.md) |
| MealCard | [AF](MealCard/app-android.md) | [AF](MealCard/app-ios.md) | [AF](MealCard/web-app.md) |
| MealLog | [AF](MealLog/app-android.md) | [AF](MealLog/app-ios.md) | [AF](MealLog/web-app.md) |
| MonthGrid | [AF](MonthGrid/app-android.md) | [AF](MonthGrid/app-ios.md) | [AF](MonthGrid/web-app.md) |
| MuscleMap | [AF](MuscleMap/app-android.md) | [AF](MuscleMap/app-ios.md) | [AF](MuscleMap/web-app.md) |
| NavigationRail | [AT](NavigationRail/app-android.md) | [AT](NavigationRail/app-ios.md) | [AT](NavigationRail/web-app.md) |
| NutritionFacts | [AF](NutritionFacts/app-android.md) | [AF](NutritionFacts/app-ios.md) | [AF](NutritionFacts/web-app.md) |
| ProgressBar | [EI](ProgressBar/app-android.md) | [EI](ProgressBar/app-ios.md) | [EI](ProgressBar/web-app.md) |
| ProgressChart | [AF](ProgressChart/app-android.md) | [AF](ProgressChart/app-ios.md) | [AF](ProgressChart/web-app.md) |
| ProposalCard | [AF](ProposalCard/app-android.md) | [AF](ProposalCard/app-ios.md) | [AF](ProposalCard/web-app.md) |
| RestTimer | [AF](RestTimer/app-android.md) | [AF](RestTimer/app-ios.md) | [AF](RestTimer/web-app.md) |
| ScannerFrame | [EI](ScannerFrame/app-android.md) | [EI](ScannerFrame/app-ios.md) | [AF](ScannerFrame/web-app.md) |
| SegmentedControl | [AF](SegmentedControl/app-android.md) | [AF](SegmentedControl/app-ios.md) | [AF](SegmentedControl/web-app.md) |
| SessionBar | [AF](SessionBar/app-android.md) | [AF](SessionBar/app-ios.md) | [AF](SessionBar/web-app.md) |
| SetRow | [AF](SetRow/app-android.md) | [AF](SetRow/app-ios.md) | [AF](SetRow/web-app.md) |
| SetupGuide | [AF](SetupGuide/app-android.md) | [AF](SetupGuide/app-ios.md) | [AF](SetupGuide/web-app.md) |
| Sheet | [AT](Sheet/app-android.md) | [AT](Sheet/app-ios.md) | [AT](Sheet/web-app.md) |
| SiteFooter | [OB](SiteFooter/app-android.md) | [OB](SiteFooter/app-ios.md) | [EI](SiteFooter/web-app.md) |
| SiteHeader | [OB](SiteHeader/app-android.md) | [OB](SiteHeader/app-ios.md) | [EI](SiteHeader/web-app.md) |
| Skeleton | [AF](Skeleton/app-android.md) | [AF](Skeleton/app-ios.md) | [OK](Skeleton/web-app.md) |
| Snackbar | [AT](Snackbar/app-android.md) | [AT](Snackbar/app-ios.md) | [AT](Snackbar/web-app.md) |
| StatGroup | [AF](StatGroup/app-android.md) | [AF](StatGroup/app-ios.md) | [AF](StatGroup/web-app.md) |
| StepProgress | [AF](StepProgress/app-android.md) | [AF](StepProgress/app-ios.md) | [AF](StepProgress/web-app.md) |
| StoreBadge |  |  | [EI](StoreBadge/web-app.md) |
| TabBar | [EI](TabBar/app-android.md) | [EI](TabBar/app-ios.md) | [EI](TabBar/web-app.md) |
| TaskItem | [AF](TaskItem/app-android.md) | [AF](TaskItem/app-ios.md) | [AF](TaskItem/web-app.md) |
| TopBar | [EI](TopBar/app-android.md) | [EI](TopBar/app-ios.md) | [EI](TopBar/web-app.md) |
| ViewCard | [AF](ViewCard/app-android.md) | [AF](ViewCard/app-ios.md) | [AF](ViewCard/web-app.md) |
| Widget | [AF](Widget/app-android.md) | [AF](Widget/app-ios.md) | [AF](Widget/web-app.md) |
| WorkoutCoach | [AF](WorkoutCoach/app-android.md) | [AF](WorkoutCoach/app-ios.md) | [AF](WorkoutCoach/web-app.md) |
