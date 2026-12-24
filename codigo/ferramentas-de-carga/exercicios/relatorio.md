# Relatório do catálogo de exercícios 2026-12-24

Gerado por `codigo/ferramentas-de-carga/exercicios/gerar.ts` do free-exercise-db no commit `1970b4a8326c2e2f65d289aca7f9b7420fddf48e` (ADR-0074 item 7). 45 curados (45 ligados a um item da fonte), 842 gerados, 10 inativos.

- **Tradução:** pt-BR revisado em 842 de 842 (`translation: reviewed`, textos em `revisao-nomes.pt-BR.json` e `revisao-passos.pt-BR.json`). A revisão foi feita pelo Claude a pedido do responsável (PQ-355). O que não está na revisão fica com a tradução automática do aparelho (Translation da Apple, cache em `traducoes.pt-BR.json`), marcada `translation: machine`.
- **Imagens:** não entram (`SAU-P-17`).
- **Mapeamento:** `MUSCLE`, `EQUIPMENT` e a regra do tipo de registro em `gerar.ts` (`mapExercise`), com as correções de `revisao-classificacao.json` (tabela abaixo).

## Inativos

| Exercício | Motivo |
|---|---|
| chin-to-chest-stretch | sem músculo principal na lista |
| iron-cross | sem passos |
| isometric-neck-exercise-front-and-back | sem músculo principal na lista |
| isometric-neck-exercise-sides | sem músculo principal na lista |
| lying-face-down-plate-neck-resistance | sem músculo principal na lista |
| lying-face-up-plate-neck-resistance | sem músculo principal na lista |
| neck-smr | sem músculo principal na lista |
| push-press | sem passos |
| seated-head-harness-neck-resistance | sem músculo principal na lista |
| side-neck-stretch | sem músculo principal na lista |

## Classificação corrigida (160 exercícios)

| Exercício | Campo | Mapeamento | Revisão | Motivo |
|---|---|---|---|---|
| 90-90-hamstring | logType | duration | reps | os passos contam repetições (10 a 20) |
| ab-roller | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| alternate-hammer-curl | equipment | dumbbell_single | dumbbell_pair | usa dois halteres |
| alternate-incline-dumbbell-curl | equipment | dumbbell_single | dumbbell_pair | usa dois halteres |
| alternating-deltoid-raise | equipment | dumbbell_single | dumbbell_pair | usa dois halteres |
| ankle-circles | logType | duration | reps | os passos contam repetições (cada círculo é uma) |
| aqua-jogging | logType | distance_duration | duration | feito por tempo |
| axle-deadlift | primaryMuscles | lower_back | back, glutes, hamstrings | variação do levantamento terra; usa barra |
| axle-deadlift | secondaryMuscles | forearms, glutes, hamstrings, back, quadriceps | lower_back, forearms, quadriceps | variação do levantamento terra; usa barra |
| axle-deadlift | equipment | other | barbell | variação do levantamento terra; usa barra |
| back-flyes-with-bands | secondaryMuscles | back, triceps | back | tríceps não participa |
| ball-leg-curl | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| band-assisted-pull-up | equipment | other | band | usa elástico, sem carga em kg |
| band-assisted-pull-up | logType | weight_reps | reps | usa elástico, sem carga em kg |
| band-hip-adductions | primaryMuscles | quadriceps | glutes | o movimento descrito é de abdução |
| barbell-ab-rollout | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| barbell-ab-rollout-on-knees | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| barbell-rollout-from-bench | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| barbell-shrug | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| barbell-shrug | secondaryMuscles | nenhum | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| barbell-shrug-behind-the-back | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| barbell-shrug-behind-the-back | secondaryMuscles | forearms | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| battling-ropes | logType | weight_reps | duration | feito por tempo |
| behind-head-chest-stretch | equipment | other | bodyweight | não usa equipamento |
| bench-press-powerlifting | primaryMuscles | triceps | chest | supino completo: peito é o principal |
| bench-press-powerlifting | secondaryMuscles | chest, forearms, back, shoulders | shoulders, triceps | supino completo: peito é o principal |
| bench-press-with-chains | primaryMuscles | triceps | chest | supino completo: peito é o principal |
| bench-press-with-chains | secondaryMuscles | chest, back, shoulders | shoulders, triceps | supino completo: peito é o principal |
| bent-arm-barbell-pullover | primaryMuscles | back | back, chest | pullover trabalha costas e peito |
| bent-arm-barbell-pullover | secondaryMuscles | chest, shoulders, triceps | shoulders, triceps | pullover trabalha costas e peito |
| bent-press | primaryMuscles | abs | shoulders, abs | desenvolvimento com inclinação lateral |
| bent-press | secondaryMuscles | glutes, hamstrings, lower_back, quadriceps, shoulders | glutes, hamstrings, triceps | desenvolvimento com inclinação lateral |
| bicycling | logType | duration | distance_duration | percorre distância |
| board-press | primaryMuscles | triceps | chest, triceps | supino com amplitude curta: peito e tríceps |
| board-press | secondaryMuscles | chest, forearms, back, shoulders | shoulders | supino com amplitude curta: peito e tríceps |
| bodyweight-flyes | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| bodyweight-mid-row | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| bodyweight-mid-row | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| box-jump-multiple-response | primaryMuscles | hamstrings | quadriceps | salto, igual aos outros do catálogo |
| box-jump-multiple-response | secondaryMuscles | glutes, quadriceps, calves | glutes, hamstrings, calves | salto, igual aos outros do catálogo |
| box-skip | primaryMuscles | hamstrings | quadriceps | salto, igual aos outros do catálogo |
| box-skip | secondaryMuscles | glutes, quadriceps, calves | glutes, hamstrings, calves | salto, igual aos outros do catálogo |
| cable-shrugs | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| cable-shrugs | secondaryMuscles | nenhum | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| calf-machine-shoulder-shrug | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| calf-machine-shoulder-shrug | secondaryMuscles | nenhum | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| calf-raise-on-a-dumbbell | equipment | dumbbell_pair | dumbbell_single | o halter é só apoio dos pés |
| calf-raise-on-a-dumbbell | logType | weight_reps | reps | o halter é só apoio dos pés |
| car-drivers | equipment | barbell | other | usa anilha |
| carioca-quick-step | logType | reps | duration | deslocamento contínuo, sem repetição para contar |
| clean-and-jerk | primaryMuscles | shoulders | full_body | movimento de corpo inteiro |
| clean-and-jerk | secondaryMuscles | abs, glutes, hamstrings, lower_back, quadriceps | shoulders, quadriceps, glutes, hamstrings, back | movimento de corpo inteiro |
| clean-and-press | primaryMuscles | shoulders | full_body | movimento de corpo inteiro |
| clean-and-press | secondaryMuscles | abs, calves, glutes, hamstrings, lower_back | shoulders, quadriceps, glutes, hamstrings, back | movimento de corpo inteiro |
| clean-shrug | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| clean-shrug | secondaryMuscles | forearms, shoulders | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| close-grip-dumbbell-press | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| concentration-curls | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| crossover-reverse-lunge | primaryMuscles | lower_back | quadriceps | é um afundo, em repetições |
| crossover-reverse-lunge | secondaryMuscles | abs, glutes, hamstrings, quadriceps | glutes, hamstrings, abs | é um afundo, em repetições |
| crossover-reverse-lunge | logType | duration | reps | é um afundo, em repetições |
| deadlift-with-bands | primaryMuscles | lower_back | back, glutes, hamstrings | variação do levantamento terra |
| deadlift-with-bands | secondaryMuscles | forearms, glutes, hamstrings, back, quadriceps | lower_back, forearms, quadriceps | variação do levantamento terra |
| deadlift-with-chains | primaryMuscles | lower_back | back, glutes, hamstrings | variação do levantamento terra |
| deadlift-with-chains | secondaryMuscles | forearms, glutes, hamstrings, back, quadriceps | lower_back, forearms, quadriceps | variação do levantamento terra |
| deficit-deadlift | primaryMuscles | lower_back | back, glutes, hamstrings | variação do levantamento terra |
| deficit-deadlift | secondaryMuscles | forearms, glutes, hamstrings, back, quadriceps | lower_back, forearms, quadriceps | variação do levantamento terra |
| dips-chest-version | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| dips-chest-version | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| donkey-calf-raises | equipment | other | machine | usa máquina |
| dumbbell-floor-press | primaryMuscles | triceps | chest, triceps | supino com amplitude curta: peito e tríceps |
| dumbbell-floor-press | secondaryMuscles | chest, shoulders | shoulders | supino com amplitude curta: peito e tríceps |
| dumbbell-lying-pronation | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| dumbbell-lying-supination | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| dumbbell-seated-box-jump | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| dumbbell-side-bend | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| dynamic-back-stretch | logType | duration | reps | feito em repetições, não por tempo |
| dynamic-chest-stretch | logType | duration | reps | feito em repetições, não por tempo |
| elbow-circles | logType | duration | reps | círculos contados, igual aos outros do catálogo |
| exercise-ball-crunch | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| exercise-ball-pull-in | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| external-rotation | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| fast-skipping | logType | reps | duration | deslocamento contínuo, sem repetição para contar |
| floor-press | primaryMuscles | triceps | chest, triceps | supino com amplitude curta: peito e tríceps |
| floor-press | secondaryMuscles | chest, shoulders | shoulders | supino com amplitude curta: peito e tríceps |
| floor-press-with-chains | primaryMuscles | triceps | chest, triceps | supino com amplitude curta: peito e tríceps |
| floor-press-with-chains | secondaryMuscles | chest, shoulders | shoulders | supino com amplitude curta: peito e tríceps |
| frog-hops | logType | duration | reps | feito em repetições, não por tempo |
| front-box-jump | primaryMuscles | hamstrings | quadriceps | salto, igual aos outros do catálogo |
| front-box-jump | secondaryMuscles | glutes, quadriceps, calves | glutes, hamstrings, calves | salto, igual aos outros do catálogo |
| front-leg-raises | logType | duration | reps | feito em repetições, não por tempo |
| front-raise-and-pullover | primaryMuscles | chest | shoulders | elevação frontal é o movimento principal; peito é secundário |
| front-raise-and-pullover | secondaryMuscles | back, shoulders, triceps | back, chest, triceps | elevação frontal é o movimento principal; peito é secundário |
| gironda-sternum-chins | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| gironda-sternum-chins | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| glute-ham-raise | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| groin-and-back-stretch | logType | duration | reps | feito em repetições, não por tempo |
| groiners | logType | duration | reps | feito em repetições, não por tempo |
| hip-circles-prone | logType | duration | reps | feito em repetições, não por tempo |
| hurdle-hops | primaryMuscles | hamstrings | quadriceps | salto, igual aos outros do catálogo |
| hurdle-hops | secondaryMuscles | glutes, quadriceps, calves | glutes, hamstrings, calves | salto, igual aos outros do catálogo |
| inchworm | logType | duration | reps | feito em repetições, não por tempo |
| incline-bench-pull | equipment | barbell | dumbbell_pair | usa dois halteres |
| inverted-row | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| inverted-row | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| inverted-row-with-straps | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| iron-crosses-stretch | logType | duration | reps | feito em repetições, não por tempo |
| kettlebell-sumo-high-pull | primaryMuscles | back | shoulders | puxada alta, como a remada alta |
| kettlebell-sumo-high-pull | secondaryMuscles | quadriceps, glutes, hamstrings, shoulders | back, glutes, hamstrings, quadriceps | puxada alta, como a remada alta |
| kettlebell-thruster | primaryMuscles | shoulders | quadriceps, shoulders | agachamento com desenvolvimento |
| kettlebell-thruster | secondaryMuscles | quadriceps, triceps | glutes, triceps | agachamento com desenvolvimento |
| kettlebell-turkish-get-up-lunge-style | primaryMuscles | shoulders | full_body | movimento de corpo inteiro |
| kettlebell-turkish-get-up-lunge-style | secondaryMuscles | abs, hamstrings, quadriceps, triceps | shoulders, abs, quadriceps, glutes, hamstrings | movimento de corpo inteiro |
| kettlebell-turkish-get-up-squat-style | primaryMuscles | shoulders | full_body | movimento de corpo inteiro |
| kettlebell-turkish-get-up-squat-style | secondaryMuscles | abs, calves, hamstrings, quadriceps, triceps | shoulders, abs, quadriceps, glutes, hamstrings | movimento de corpo inteiro |
| kipping-muscle-up | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| kipping-muscle-up | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| knee-circles | logType | duration | reps | os passos contam repetições |
| knee-hip-raise-on-parallel-bars | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| knee-hip-raise-on-parallel-bars | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| knee-tuck-jump | primaryMuscles | hamstrings | quadriceps | salto, igual aos outros do catálogo |
| knee-tuck-jump | secondaryMuscles | glutes, quadriceps, calves | glutes, hamstrings, calves | salto, igual aos outros do catálogo |
| kneeling-arm-drill | logType | reps | duration | movimento contínuo no ritmo da corrida, sem repetição para contar |
| leverage-shrug | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| leverage-shrug | secondaryMuscles | forearms | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| london-bridges | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| lower-back-curl | primaryMuscles | abs | lower_back | extensão da lombar em repetições |
| lower-back-curl | secondaryMuscles | nenhum | glutes | extensão da lombar em repetições |
| lower-back-curl | logType | duration | reps | extensão da lombar em repetições |
| lunge-pass-through | primaryMuscles | hamstrings | quadriceps | é um afundo |
| lunge-pass-through | secondaryMuscles | calves, glutes, quadriceps | glutes, hamstrings, calves | é um afundo |
| lying-hamstring | equipment | other | bodyweight | não usa equipamento |
| mixed-grip-chin | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| mixed-grip-chin | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| mountain-climbers | primaryMuscles | quadriceps | abs, quadriceps | o abdômen é principal; feito por tempo (20 a 30 s nos passos) |
| mountain-climbers | secondaryMuscles | chest, hamstrings, shoulders | shoulders, chest, hamstrings | o abdômen é principal; feito por tempo (20 a 30 s nos passos) |
| mountain-climbers | logType | reps | duration | o abdômen é principal; feito por tempo (20 a 30 s nos passos) |
| moving-claw-series | logType | reps | duration | educativo feito correndo, sem repetição para contar |
| muscle-up | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| muscle-up | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| one-arm-chin-up | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| one-arm-chin-up | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| one-arm-floor-press | primaryMuscles | triceps | chest, triceps | supino com amplitude curta: peito e tríceps |
| one-arm-floor-press | secondaryMuscles | chest, shoulders | shoulders | supino com amplitude curta: peito e tríceps |
| one-arm-kettlebell-clean-and-jerk | primaryMuscles | shoulders | full_body | movimento de corpo inteiro |
| one-arm-kettlebell-clean-and-jerk | secondaryMuscles | nenhum | shoulders, quadriceps, glutes, hamstrings, back | movimento de corpo inteiro |
| overhead-lat | equipment | other | bodyweight | não usa equipamento |
| parallel-bar-dip | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| parallel-bar-dip | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| physioball-hip-bridge | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| pin-presses | primaryMuscles | triceps | chest, triceps | supino com amplitude curta: peito e tríceps |
| pin-presses | secondaryMuscles | chest, forearms, back, shoulders | shoulders | supino com amplitude curta: peito e tríceps |
| platform-hamstring-slides | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| plie-dumbbell-squat | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| plyo-kettlebell-pushups | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| power-jerk | primaryMuscles | quadriceps | shoulders, quadriceps | o jerk termina acima da cabeça: ombros e quadríceps |
| power-jerk | secondaryMuscles | abs, calves, glutes, hamstrings, shoulders | glutes, hamstrings, triceps | o jerk termina acima da cabeça: ombros e quadríceps |
| prone-manual-hamstring | logType | duration | reps | feito em repetições, não por tempo |
| push-ups-with-feet-on-an-exercise-ball | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| rack-pull-with-bands | primaryMuscles | lower_back | back, glutes, hamstrings | variação do levantamento terra |
| rack-pull-with-bands | secondaryMuscles | forearms, glutes, hamstrings, quadriceps, back | lower_back, forearms, quadriceps | variação do levantamento terra |
| rack-pulls | primaryMuscles | lower_back | back, glutes, hamstrings | variação do levantamento terra |
| rack-pulls | secondaryMuscles | forearms, glutes, hamstrings, back | lower_back, forearms, quadriceps | variação do levantamento terra |
| rear-leg-raises | primaryMuscles | quadriceps | glutes | elevação da perna para trás trabalha glúteos, em repetições |
| rear-leg-raises | secondaryMuscles | nenhum | hamstrings | elevação da perna para trás trabalha glúteos, em repetições |
| rear-leg-raises | logType | duration | reps | elevação da perna para trás trabalha glúteos, em repetições |
| reverse-band-bench-press | primaryMuscles | triceps | chest | supino completo: peito é o principal |
| reverse-band-bench-press | secondaryMuscles | chest, forearms, back, shoulders | shoulders, triceps | supino completo: peito é o principal |
| reverse-band-deadlift | primaryMuscles | lower_back | back, glutes, hamstrings | variação do levantamento terra |
| reverse-band-deadlift | secondaryMuscles | glutes, quadriceps, calves, hamstrings | lower_back, forearms, quadriceps | variação do levantamento terra |
| reverse-band-sumo-deadlift | primaryMuscles | hamstrings | glutes, hamstrings, quadriceps | terra sumô: glúteos, posteriores e quadríceps |
| reverse-band-sumo-deadlift | secondaryMuscles | glutes, quadriceps, calves, forearms, lower_back | back, lower_back, forearms | terra sumô: glúteos, posteriores e quadríceps |
| ring-dips | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| rocky-pull-ups-pulldowns | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| rocky-pull-ups-pulldowns | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| rope-climb | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| scissor-kick | logType | duration | reps | feito em repetições, não por tempo |
| seated-band-hamstring-curl | equipment | other | band | usa elástico, sem carga em kg |
| seated-band-hamstring-curl | logType | weight_reps | reps | usa elástico, sem carga em kg |
| seated-triceps-press | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| see-saw-press-alternating-side-press | equipment | dumbbell_single | dumbbell_pair | usa dois halteres |
| shoulder-circles | logType | duration | reps | círculos contados, igual aos outros do catálogo |
| shoulder-raise | logType | duration | reps | feito em repetições, não por tempo |
| side-leg-raises | primaryMuscles | quadriceps | glutes | elevação lateral da perna é abdução, em repetições |
| side-leg-raises | logType | duration | reps | elevação lateral da perna é abdução, em repetições |
| side-to-side-chins | equipment | other | bodyweight | peso do corpo, sem carga em kg |
| side-to-side-chins | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| single-leg-high-box-squat | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| sit-squats | logType | duration | reps | feito em repetições, não por tempo |
| skating | logType | duration | distance_duration | percorre distância |
| smith-incline-shoulder-raise | equipment | barbell | machine | usa máquina |
| smith-machine-behind-the-back-shrug | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| smith-machine-behind-the-back-shrug | secondaryMuscles | shoulders | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| smith-machine-upright-row | primaryMuscles | back | shoulders | remada alta, igual às outras do catálogo |
| smith-machine-upright-row | secondaryMuscles | biceps, shoulders | back, biceps | remada alta, igual às outras do catálogo |
| snatch-shrug | primaryMuscles | back | shoulders | encolhimento, igual ao curado `dumbbell-shrug` |
| snatch-shrug | secondaryMuscles | forearms, shoulders | back, forearms | encolhimento, igual ao curado `dumbbell-shrug` |
| split-jerk | primaryMuscles | quadriceps | shoulders, quadriceps | o jerk termina acima da cabeça: ombros e quadríceps |
| split-jerk | secondaryMuscles | glutes, hamstrings, shoulders, triceps | glutes, hamstrings, triceps | o jerk termina acima da cabeça: ombros e quadríceps |
| split-squats | primaryMuscles | hamstrings | quadriceps | agachamento, em repetições |
| split-squats | secondaryMuscles | calves, glutes, quadriceps | glutes, hamstrings, calves | agachamento, em repetições |
| split-squats | logType | duration | reps | agachamento, em repetições |
| squat-jerk | primaryMuscles | quadriceps | shoulders, quadriceps | o jerk termina acima da cabeça: ombros e quadríceps |
| squat-jerk | secondaryMuscles | calves, glutes, hamstrings, shoulders, triceps | glutes, hamstrings, triceps | o jerk termina acima da cabeça: ombros e quadríceps |
| standing-alternating-dumbbell-press | equipment | dumbbell_single | dumbbell_pair | usa dois halteres |
| standing-biceps-stretch | equipment | other | bodyweight | não usa equipamento |
| standing-concentration-curl | equipment | dumbbell_pair | dumbbell_single | usa um halter |
| standing-dumbbell-upright-row | primaryMuscles | back | shoulders | remada alta, igual às outras do catálogo |
| standing-dumbbell-upright-row | secondaryMuscles | biceps, shoulders | back, biceps | remada alta, igual às outras do catálogo |
| standing-hip-circles | logType | duration | reps | círculos contados, igual aos outros do catálogo |
| standing-olympic-plate-hand-squeeze | logType | duration | weight_reps | repetições com carga |
| straight-arm-dumbbell-pullover | primaryMuscles | chest | back, chest | pullover trabalha costas e peito, com um halter |
| straight-arm-dumbbell-pullover | secondaryMuscles | back, shoulders, triceps | shoulders, triceps | pullover trabalha costas e peito, com um halter |
| straight-arm-dumbbell-pullover | equipment | dumbbell_pair | dumbbell_single | pullover trabalha costas e peito, com um halter |
| sumo-deadlift | primaryMuscles | hamstrings | glutes, hamstrings, quadriceps | terra sumô: glúteos, posteriores e quadríceps |
| sumo-deadlift | secondaryMuscles | quadriceps, forearms, glutes, lower_back, back | back, lower_back, forearms | terra sumô: glúteos, posteriores e quadríceps |
| sumo-deadlift-with-bands | primaryMuscles | hamstrings | glutes, hamstrings, quadriceps | terra sumô: glúteos, posteriores e quadríceps |
| sumo-deadlift-with-bands | secondaryMuscles | quadriceps, forearms, glutes, lower_back, back | back, lower_back, forearms | terra sumô: glúteos, posteriores e quadríceps |
| sumo-deadlift-with-chains | primaryMuscles | hamstrings | glutes, hamstrings, quadriceps | terra sumô: glúteos, posteriores e quadríceps |
| sumo-deadlift-with-chains | secondaryMuscles | glutes, quadriceps, forearms, lower_back, back | back, lower_back, forearms | terra sumô: glúteos, posteriores e quadríceps |
| superman | logType | duration | reps | os passos contam repetições, com 2 s de contração em cada |
| suspended-fallout | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| suspended-push-up | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| suspended-reverse-crunch | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| suspended-row | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| suspended-split-squat | logType | weight_reps | reps | peso do corpo, sem carga em kg |
| toe-touchers | logType | duration | reps | feito em repetições, não por tempo |
| torso-rotation | logType | duration | reps | feito em repetições, não por tempo |
| trap-bar-deadlift | primaryMuscles | quadriceps | quadriceps, glutes, hamstrings | terra com barra hexagonal |
| trap-bar-deadlift | secondaryMuscles | glutes, hamstrings | back, lower_back, forearms | terra com barra hexagonal |
| trap-bar-deadlift | equipment | other | barbell | terra com barra hexagonal |
| two-arm-kettlebell-clean | primaryMuscles | shoulders | hamstrings | o clean parte do quadril, como os outros do catálogo |
| two-arm-kettlebell-clean | secondaryMuscles | calves, glutes, hamstrings, lower_back, back | glutes, lower_back, back, shoulders | o clean parte do quadril, como os outros do catálogo |
| upright-cable-row | primaryMuscles | back | shoulders | remada alta, igual às outras do catálogo |
| upright-cable-row | secondaryMuscles | shoulders | back, biceps | remada alta, igual às outras do catálogo |
| upright-row-with-bands | primaryMuscles | back | shoulders | remada alta, igual às outras do catálogo |
| upright-row-with-bands | secondaryMuscles | shoulders | back, biceps | remada alta, igual às outras do catálogo |
| vertical-swing | equipment | dumbbell_pair | dumbbell_single | balanço com um halter, com carga |
| vertical-swing | logType | reps | weight_reps | balanço com um halter, com carga |
| weighted-sissy-squat | equipment | barbell | other | usa anilha |
| weighted-sit-ups-with-bands | equipment | other | band | usa elástico, sem carga em kg |
| weighted-sit-ups-with-bands | logType | weight_reps | reps | usa elástico, sem carga em kg |
| wide-grip-decline-barbell-pullover | primaryMuscles | chest | back, chest | pullover trabalha costas e peito |
| windmills | logType | duration | reps | feito em repetições, não por tempo |
| wrist-circles | logType | duration | reps | os passos contam repetições |
