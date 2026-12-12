// GERADO por codigo/apps/web-app/modules/workouts/scripts/generate-exercise-catalog.mjs a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json (ART-EXERCICIOS). Não edite à mão.

import type { ExerciseCatalog } from './exercises.ts';

export const EXERCISE_CATALOG: ExerciseCatalog = {
  "version": "2026-12-12",
  "muscleGroups": [
    {
      "id": "chest",
      "name": {
        "pt-BR": "Peito",
        "en-US": "Chest"
      }
    },
    {
      "id": "back",
      "name": {
        "pt-BR": "Costas",
        "en-US": "Back"
      }
    },
    {
      "id": "shoulders",
      "name": {
        "pt-BR": "Ombros",
        "en-US": "Shoulders"
      }
    },
    {
      "id": "biceps",
      "name": {
        "pt-BR": "Bíceps",
        "en-US": "Biceps"
      }
    },
    {
      "id": "triceps",
      "name": {
        "pt-BR": "Tríceps",
        "en-US": "Triceps"
      }
    },
    {
      "id": "forearms",
      "name": {
        "pt-BR": "Antebraços",
        "en-US": "Forearms"
      }
    },
    {
      "id": "abs",
      "name": {
        "pt-BR": "Abdômen",
        "en-US": "Abs"
      }
    },
    {
      "id": "lower_back",
      "name": {
        "pt-BR": "Lombar",
        "en-US": "Lower back"
      }
    },
    {
      "id": "glutes",
      "name": {
        "pt-BR": "Glúteos",
        "en-US": "Glutes"
      }
    },
    {
      "id": "quadriceps",
      "name": {
        "pt-BR": "Quadríceps",
        "en-US": "Quadriceps"
      }
    },
    {
      "id": "hamstrings",
      "name": {
        "pt-BR": "Posteriores de coxa",
        "en-US": "Hamstrings"
      }
    },
    {
      "id": "calves",
      "name": {
        "pt-BR": "Panturrilhas",
        "en-US": "Calves"
      }
    },
    {
      "id": "full_body",
      "name": {
        "pt-BR": "Corpo todo",
        "en-US": "Full body"
      }
    },
    {
      "id": "cardio",
      "name": {
        "pt-BR": "Cardio",
        "en-US": "Cardio"
      }
    }
  ],
  "equipment": [
    {
      "id": "barbell",
      "name": {
        "pt-BR": "Barra",
        "en-US": "Barbell"
      }
    },
    {
      "id": "dumbbell_pair",
      "name": {
        "pt-BR": "Halteres em par",
        "en-US": "Dumbbells (pair)"
      }
    },
    {
      "id": "dumbbell_single",
      "name": {
        "pt-BR": "Halter único",
        "en-US": "Single dumbbell"
      }
    },
    {
      "id": "machine",
      "name": {
        "pt-BR": "Máquina",
        "en-US": "Machine"
      }
    },
    {
      "id": "cable",
      "name": {
        "pt-BR": "Cabo",
        "en-US": "Cable"
      }
    },
    {
      "id": "kettlebell",
      "name": {
        "pt-BR": "Kettlebell",
        "en-US": "Kettlebell"
      }
    },
    {
      "id": "band",
      "name": {
        "pt-BR": "Elástico",
        "en-US": "Resistance band"
      }
    },
    {
      "id": "bodyweight",
      "name": {
        "pt-BR": "Peso corporal",
        "en-US": "Bodyweight"
      }
    },
    {
      "id": "other",
      "name": {
        "pt-BR": "Outro",
        "en-US": "Other"
      }
    }
  ],
  "logTypes": [
    {
      "id": "weight_reps",
      "name": {
        "pt-BR": "Carga e repetições",
        "en-US": "Weight and reps"
      }
    },
    {
      "id": "reps",
      "name": {
        "pt-BR": "Só repetições",
        "en-US": "Reps only"
      }
    },
    {
      "id": "duration",
      "name": {
        "pt-BR": "Duração",
        "en-US": "Duration"
      }
    },
    {
      "id": "distance_duration",
      "name": {
        "pt-BR": "Distância e duração",
        "en-US": "Distance and duration"
      }
    }
  ],
  "exercises": [
    {
      "id": "barbell-bench-press",
      "status": "active",
      "name": {
        "pt-BR": "Supino reto com barra",
        "en-US": "Barbell bench press"
      },
      "synonyms": {
        "pt-BR": [
          "supino"
        ],
        "en-US": [
          "bench press"
        ]
      },
      "primaryMuscles": [
        "chest"
      ],
      "secondaryMuscles": [
        "triceps",
        "shoulders"
      ],
      "equipment": "barbell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Deite no banco com os olhos na linha da barra e os pés firmes no chão.",
          "Desça a barra até a altura do meio do peito, com os cotovelos a cerca de 45° do tronco.",
          "Empurre a barra para cima até estender os braços, sem tirar o quadril do banco."
        ],
        "en-US": [
          "Lie on the bench with your eyes under the bar and feet flat on the floor.",
          "Lower the bar to mid-chest, elbows about 45° from your torso.",
          "Press the bar up until your arms are straight, keeping your hips on the bench."
        ]
      },
      "illustration": null
    },
    {
      "id": "incline-dumbbell-press",
      "status": "active",
      "name": {
        "pt-BR": "Supino inclinado com halteres",
        "en-US": "Incline dumbbell press"
      },
      "synonyms": {
        "pt-BR": [
          "supino inclinado"
        ],
        "en-US": [
          "incline press"
        ]
      },
      "primaryMuscles": [
        "chest"
      ],
      "secondaryMuscles": [
        "shoulders",
        "triceps"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Ajuste o banco entre 30° e 45° e sente com um halter em cada mão, apoiado nas coxas.",
          "Deite e posicione os halteres na altura do peito, palmas para a frente.",
          "Empurre os halteres para cima e desça devagar até a altura do peito."
        ],
        "en-US": [
          "Set the bench to 30–45° and sit with a dumbbell on each thigh.",
          "Lie back and bring the dumbbells to chest level, palms facing forward.",
          "Press the dumbbells up and lower them slowly back to chest level."
        ]
      },
      "illustration": null
    },
    {
      "id": "push-up",
      "status": "active",
      "name": {
        "pt-BR": "Flexão de braços",
        "en-US": "Push-up"
      },
      "synonyms": {
        "pt-BR": [
          "flexão"
        ],
        "en-US": [
          "press-up"
        ]
      },
      "primaryMuscles": [
        "chest"
      ],
      "secondaryMuscles": [
        "triceps",
        "shoulders",
        "abs"
      ],
      "equipment": "bodyweight",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Apoie as mãos no chão um pouco além da largura dos ombros, corpo reto dos ombros aos pés.",
          "Desça o peito em direção ao chão, cotovelos apontando para trás e para fora.",
          "Empurre o chão até estender os braços, sem deixar o quadril cair."
        ],
        "en-US": [
          "Place your hands slightly wider than your shoulders, body straight from shoulders to feet.",
          "Lower your chest toward the floor, elbows pointing back and out.",
          "Push the floor away until your arms are straight, without letting your hips sag."
        ]
      },
      "illustration": null
    },
    {
      "id": "cable-crossover",
      "status": "active",
      "name": {
        "pt-BR": "Crucifixo no cabo",
        "en-US": "Cable crossover"
      },
      "synonyms": {
        "pt-BR": [
          "crossover"
        ],
        "en-US": [
          "cable fly"
        ]
      },
      "primaryMuscles": [
        "chest"
      ],
      "secondaryMuscles": [
        "shoulders"
      ],
      "equipment": "cable",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Fique no centro da estação de cabos com uma alça em cada mão, um pé à frente.",
          "Com os cotovelos levemente flexionados, traga as mãos à frente do peito em arco.",
          "Volte devagar até sentir o peito alongar, sem passar a linha dos ombros."
        ],
        "en-US": [
          "Stand in the middle of the cable station with a handle in each hand, one foot forward.",
          "With elbows slightly bent, bring your hands together in front of your chest in an arc.",
          "Return slowly until you feel a chest stretch, without going past shoulder line."
        ]
      },
      "illustration": null
    },
    {
      "id": "dumbbell-fly",
      "status": "active",
      "name": {
        "pt-BR": "Crucifixo com halteres",
        "en-US": "Dumbbell fly"
      },
      "synonyms": {
        "pt-BR": [
          "crucifixo reto"
        ],
        "en-US": [
          "flat fly"
        ]
      },
      "primaryMuscles": [
        "chest"
      ],
      "secondaryMuscles": [
        "shoulders"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Deite no banco com os halteres acima do peito, palmas uma para a outra.",
          "Abra os braços em arco, cotovelos levemente flexionados, até a linha do peito.",
          "Feche os braços pelo mesmo arco até os halteres quase se tocarem."
        ],
        "en-US": [
          "Lie on the bench with dumbbells above your chest, palms facing each other.",
          "Open your arms in an arc, elbows slightly bent, down to chest line.",
          "Bring the dumbbells back up along the same arc until they almost touch."
        ]
      },
      "illustration": null
    },
    {
      "id": "pull-up",
      "status": "active",
      "name": {
        "pt-BR": "Barra fixa",
        "en-US": "Pull-up"
      },
      "synonyms": {
        "pt-BR": [
          "barra",
          "pull up"
        ],
        "en-US": [
          "chin-up bar"
        ]
      },
      "primaryMuscles": [
        "back"
      ],
      "secondaryMuscles": [
        "biceps",
        "forearms"
      ],
      "equipment": "bodyweight",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Segure a barra com as palmas para a frente, mãos um pouco além da largura dos ombros.",
          "Puxe o corpo até o queixo passar a barra, levando os cotovelos para baixo.",
          "Desça devagar até estender os braços."
        ],
        "en-US": [
          "Grip the bar palms forward, hands slightly wider than your shoulders.",
          "Pull yourself up until your chin clears the bar, driving your elbows down.",
          "Lower slowly until your arms are straight."
        ]
      },
      "illustration": null
    },
    {
      "id": "lat-pulldown",
      "status": "active",
      "name": {
        "pt-BR": "Puxada na polia",
        "en-US": "Lat pulldown"
      },
      "synonyms": {
        "pt-BR": [
          "puxada frontal",
          "pulley"
        ],
        "en-US": [
          "pulldown"
        ]
      },
      "primaryMuscles": [
        "back"
      ],
      "secondaryMuscles": [
        "biceps"
      ],
      "equipment": "cable",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Sente com as coxas presas sob o apoio e segure a barra com as mãos afastadas.",
          "Puxe a barra até a parte de cima do peito, peito aberto e ombros para baixo.",
          "Volte devagar até estender os braços."
        ],
        "en-US": [
          "Sit with your thighs under the pad and grip the bar wide.",
          "Pull the bar to your upper chest, chest up and shoulders down.",
          "Return slowly until your arms are straight."
        ]
      },
      "illustration": null
    },
    {
      "id": "barbell-bent-over-row",
      "status": "active",
      "name": {
        "pt-BR": "Remada curvada com barra",
        "en-US": "Barbell bent-over row"
      },
      "synonyms": {
        "pt-BR": [
          "remada curvada"
        ],
        "en-US": [
          "bent-over row"
        ]
      },
      "primaryMuscles": [
        "back"
      ],
      "secondaryMuscles": [
        "biceps",
        "lower_back"
      ],
      "equipment": "barbell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Em pé, incline o tronco à frente com as costas retas e os joelhos levemente flexionados.",
          "Puxe a barra em direção ao umbigo, levando os cotovelos para trás.",
          "Desça a barra devagar até estender os braços, sem arredondar as costas."
        ],
        "en-US": [
          "Hinge forward with a flat back and soft knees.",
          "Pull the bar toward your belly button, driving your elbows back.",
          "Lower the bar slowly until your arms are straight, keeping your back flat."
        ]
      },
      "illustration": null
    },
    {
      "id": "one-arm-dumbbell-row",
      "status": "active",
      "name": {
        "pt-BR": "Remada unilateral com halter",
        "en-US": "One-arm dumbbell row"
      },
      "synonyms": {
        "pt-BR": [
          "serrote"
        ],
        "en-US": [
          "single-arm row"
        ]
      },
      "primaryMuscles": [
        "back"
      ],
      "secondaryMuscles": [
        "biceps"
      ],
      "equipment": "dumbbell_single",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Apoie um joelho e a mão do mesmo lado no banco, costas retas.",
          "Puxe o halter em direção ao quadril, cotovelo junto ao corpo.",
          "Desça devagar e troque de lado ao terminar as repetições."
        ],
        "en-US": [
          "Place one knee and the same-side hand on the bench, back flat.",
          "Pull the dumbbell toward your hip, elbow close to your body.",
          "Lower slowly and switch sides after your reps."
        ]
      },
      "illustration": null
    },
    {
      "id": "dumbbell-pullover",
      "status": "active",
      "name": {
        "pt-BR": "Pullover com halter",
        "en-US": "Dumbbell pullover"
      },
      "synonyms": {
        "pt-BR": [
          "pullover"
        ],
        "en-US": [
          "pullover"
        ]
      },
      "primaryMuscles": [
        "back",
        "chest"
      ],
      "secondaryMuscles": [
        "triceps"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Deite no banco com as costas apoiadas e os pés firmes no chão.",
          "Segure um halter em cada mão acima do peito, cotovelos levemente dobrados.",
          "Leve os halteres para trás da cabeça em arco, até sentir o alongamento, e volte pelo mesmo arco."
        ],
        "en-US": [
          "Lie on the bench with your back supported and your feet flat on the floor.",
          "Hold a dumbbell in each hand above your chest, elbows slightly bent.",
          "Lower the dumbbells behind your head in an arc until you feel the stretch, then return along the same arc."
        ]
      },
      "illustration": null
    },
    {
      "id": "seated-cable-row",
      "status": "active",
      "name": {
        "pt-BR": "Remada baixa no cabo",
        "en-US": "Seated cable row"
      },
      "synonyms": {
        "pt-BR": [
          "remada baixa"
        ],
        "en-US": [
          "cable row"
        ]
      },
      "primaryMuscles": [
        "back"
      ],
      "secondaryMuscles": [
        "biceps"
      ],
      "equipment": "cable",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Sente com os pés apoiados e segure o triângulo com os braços estendidos.",
          "Puxe o triângulo até o abdômen, peito aberto, sem jogar o tronco para trás.",
          "Volte devagar até estender os braços."
        ],
        "en-US": [
          "Sit with feet braced and hold the handle with straight arms.",
          "Pull the handle to your belly, chest up, without leaning back.",
          "Return slowly until your arms are straight."
        ]
      },
      "illustration": null
    },
    {
      "id": "deadlift",
      "status": "active",
      "name": {
        "pt-BR": "Levantamento terra",
        "en-US": "Deadlift"
      },
      "synonyms": {
        "pt-BR": [
          "terra"
        ],
        "en-US": [
          "conventional deadlift"
        ]
      },
      "primaryMuscles": [
        "back",
        "glutes",
        "hamstrings"
      ],
      "secondaryMuscles": [
        "lower_back",
        "forearms",
        "quadriceps"
      ],
      "equipment": "barbell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Fique com a barra sobre o meio dos pés e segure-a com as mãos fora dos joelhos.",
          "Com as costas retas, empurre o chão e estenda quadril e joelhos juntos.",
          "Desça a barra rente às pernas, levando o quadril para trás."
        ],
        "en-US": [
          "Stand with the bar over mid-foot and grip it just outside your knees.",
          "With a flat back, push the floor away and extend hips and knees together.",
          "Lower the bar close to your legs, pushing your hips back."
        ]
      },
      "illustration": null
    },
    {
      "id": "overhead-press",
      "status": "active",
      "name": {
        "pt-BR": "Desenvolvimento com barra",
        "en-US": "Overhead press"
      },
      "synonyms": {
        "pt-BR": [
          "desenvolvimento militar"
        ],
        "en-US": [
          "military press"
        ]
      },
      "primaryMuscles": [
        "shoulders"
      ],
      "secondaryMuscles": [
        "triceps",
        "abs"
      ],
      "equipment": "barbell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Em pé, segure a barra na altura dos ombros, mãos um pouco além da largura deles.",
          "Empurre a barra acima da cabeça até estender os braços, abdômen firme.",
          "Desça devagar até a altura dos ombros."
        ],
        "en-US": [
          "Stand holding the bar at shoulder height, hands just wider than shoulders.",
          "Press the bar overhead until your arms are straight, core braced.",
          "Lower slowly to shoulder height."
        ]
      },
      "illustration": null
    },
    {
      "id": "seated-dumbbell-shoulder-press",
      "status": "active",
      "name": {
        "pt-BR": "Desenvolvimento com halteres",
        "en-US": "Seated dumbbell shoulder press"
      },
      "synonyms": {
        "pt-BR": [
          "desenvolvimento sentado"
        ],
        "en-US": [
          "dumbbell press"
        ]
      },
      "primaryMuscles": [
        "shoulders"
      ],
      "secondaryMuscles": [
        "triceps"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Sente no banco com encosto alto e os halteres na altura dos ombros.",
          "Empurre os halteres para cima até estender os braços.",
          "Desça devagar até a altura das orelhas."
        ],
        "en-US": [
          "Sit on an upright bench with dumbbells at shoulder height.",
          "Press them overhead until your arms are straight.",
          "Lower slowly to ear level."
        ]
      },
      "illustration": null
    },
    {
      "id": "lateral-raise",
      "status": "active",
      "name": {
        "pt-BR": "Elevação lateral",
        "en-US": "Lateral raise"
      },
      "synonyms": {
        "pt-BR": [
          "elevação lateral com halteres"
        ],
        "en-US": [
          "side raise"
        ]
      },
      "primaryMuscles": [
        "shoulders"
      ],
      "secondaryMuscles": [],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Em pé, segure um halter em cada mão ao lado do corpo.",
          "Eleve os braços pelos lados até a altura dos ombros, cotovelos levemente flexionados.",
          "Desça devagar, sem balançar o corpo."
        ],
        "en-US": [
          "Stand holding a dumbbell in each hand at your sides.",
          "Raise your arms out to shoulder height, elbows slightly bent.",
          "Lower slowly without swinging."
        ]
      },
      "illustration": null
    },
    {
      "id": "face-pull",
      "status": "active",
      "name": {
        "pt-BR": "Face pull",
        "en-US": "Face pull"
      },
      "synonyms": {
        "pt-BR": [
          "puxada para o rosto"
        ],
        "en-US": [
          "rope face pull"
        ]
      },
      "primaryMuscles": [
        "shoulders"
      ],
      "secondaryMuscles": [
        "back"
      ],
      "equipment": "cable",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Ajuste a polia na altura do rosto e segure a corda com as duas mãos.",
          "Puxe a corda em direção ao rosto, abrindo as mãos e levando os cotovelos para fora.",
          "Volte devagar até estender os braços."
        ],
        "en-US": [
          "Set the pulley at face height and hold the rope with both hands.",
          "Pull the rope toward your face, splitting your hands and driving elbows out.",
          "Return slowly until your arms are straight."
        ]
      },
      "illustration": null
    },
    {
      "id": "dumbbell-shrug",
      "status": "active",
      "name": {
        "pt-BR": "Encolhimento com halteres",
        "en-US": "Dumbbell shrug"
      },
      "synonyms": {
        "pt-BR": [
          "encolhimento",
          "trapézio"
        ],
        "en-US": [
          "shrug"
        ]
      },
      "primaryMuscles": [
        "shoulders"
      ],
      "secondaryMuscles": [
        "forearms"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Fique em pé com um halter em cada mão, braços estendidos ao lado do corpo.",
          "Suba os ombros em direção às orelhas, sem dobrar os cotovelos.",
          "Segure 1 segundo em cima e desça devagar."
        ],
        "en-US": [
          "Stand with a dumbbell in each hand, arms straight at your sides.",
          "Raise your shoulders toward your ears without bending your elbows.",
          "Hold for 1 second at the top and lower slowly."
        ]
      },
      "illustration": null
    },
    {
      "id": "barbell-curl",
      "status": "active",
      "name": {
        "pt-BR": "Rosca direta",
        "en-US": "Barbell curl"
      },
      "synonyms": {
        "pt-BR": [
          "rosca com barra"
        ],
        "en-US": [
          "biceps curl"
        ]
      },
      "primaryMuscles": [
        "biceps"
      ],
      "secondaryMuscles": [
        "forearms"
      ],
      "equipment": "barbell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Em pé, segure a barra com as palmas para a frente, cotovelos junto ao corpo.",
          "Flexione os cotovelos até a barra chegar perto dos ombros.",
          "Desça devagar até estender os braços, sem balançar o tronco."
        ],
        "en-US": [
          "Stand holding the bar palms forward, elbows at your sides.",
          "Curl the bar up toward your shoulders.",
          "Lower slowly until your arms are straight, without swinging."
        ]
      },
      "illustration": null
    },
    {
      "id": "hammer-curl",
      "status": "active",
      "name": {
        "pt-BR": "Rosca martelo",
        "en-US": "Hammer curl"
      },
      "synonyms": {
        "pt-BR": [
          "martelo"
        ],
        "en-US": [
          "neutral-grip curl"
        ]
      },
      "primaryMuscles": [
        "biceps"
      ],
      "secondaryMuscles": [
        "forearms"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Em pé, segure os halteres com as palmas viradas para o corpo.",
          "Flexione os cotovelos mantendo as palmas nessa posição.",
          "Desça devagar até estender os braços."
        ],
        "en-US": [
          "Stand holding dumbbells with palms facing your body.",
          "Curl them up keeping that grip.",
          "Lower slowly until your arms are straight."
        ]
      },
      "illustration": null
    },
    {
      "id": "dumbbell-curl",
      "status": "active",
      "name": {
        "pt-BR": "Rosca alternada com halteres",
        "en-US": "Alternating dumbbell curl"
      },
      "synonyms": {
        "pt-BR": [
          "rosca alternada"
        ],
        "en-US": [
          "dumbbell curl"
        ]
      },
      "primaryMuscles": [
        "biceps"
      ],
      "secondaryMuscles": [
        "forearms"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Em pé, segure um halter em cada mão, braços estendidos.",
          "Flexione um braço de cada vez, girando a palma para cima durante a subida.",
          "Desça devagar e alterne os lados."
        ],
        "en-US": [
          "Stand holding a dumbbell in each hand, arms straight.",
          "Curl one arm at a time, turning the palm up as you lift.",
          "Lower slowly and alternate sides."
        ]
      },
      "illustration": null
    },
    {
      "id": "triceps-rope-pushdown",
      "status": "active",
      "name": {
        "pt-BR": "Tríceps corda",
        "en-US": "Triceps rope pushdown"
      },
      "synonyms": {
        "pt-BR": [
          "tríceps na polia com corda"
        ],
        "en-US": [
          "rope pushdown"
        ]
      },
      "primaryMuscles": [
        "triceps"
      ],
      "secondaryMuscles": [],
      "equipment": "cable",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Segure a corda na polia alta, cotovelos junto ao corpo.",
          "Estenda os cotovelos empurrando a corda para baixo e abrindo as mãos no fim.",
          "Volte devagar até os antebraços passarem da horizontal."
        ],
        "en-US": [
          "Hold the rope on a high pulley, elbows at your sides.",
          "Extend your elbows pushing the rope down and spreading your hands at the bottom.",
          "Return slowly until your forearms pass horizontal."
        ]
      },
      "illustration": null
    },
    {
      "id": "overhead-dumbbell-triceps-extension",
      "status": "active",
      "name": {
        "pt-BR": "Tríceps francês com halter",
        "en-US": "Overhead dumbbell triceps extension"
      },
      "synonyms": {
        "pt-BR": [
          "tríceps francês"
        ],
        "en-US": [
          "overhead extension"
        ]
      },
      "primaryMuscles": [
        "triceps"
      ],
      "secondaryMuscles": [],
      "equipment": "dumbbell_single",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Sentado ou em pé, segure um halter com as duas mãos acima da cabeça.",
          "Desça o halter atrás da cabeça flexionando os cotovelos, que ficam apontados para cima.",
          "Estenda os cotovelos até voltar à posição inicial."
        ],
        "en-US": [
          "Seated or standing, hold one dumbbell overhead with both hands.",
          "Lower it behind your head by bending your elbows, which stay pointing up.",
          "Extend your elbows back to the start."
        ]
      },
      "illustration": null
    },
    {
      "id": "bench-dip",
      "status": "active",
      "name": {
        "pt-BR": "Mergulho no banco",
        "en-US": "Bench dip"
      },
      "synonyms": {
        "pt-BR": [
          "tríceps banco"
        ],
        "en-US": [
          "triceps dip"
        ]
      },
      "primaryMuscles": [
        "triceps"
      ],
      "secondaryMuscles": [
        "chest",
        "shoulders"
      ],
      "equipment": "bodyweight",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Apoie as mãos na borda de um banco atrás de você, pernas à frente.",
          "Desça o corpo flexionando os cotovelos até cerca de 90°.",
          "Empurre o banco até estender os braços."
        ],
        "en-US": [
          "Place your hands on a bench edge behind you, legs in front.",
          "Lower your body by bending your elbows to about 90°.",
          "Push back up until your arms are straight."
        ]
      },
      "illustration": null
    },
    {
      "id": "back-squat",
      "status": "active",
      "name": {
        "pt-BR": "Agachamento livre",
        "en-US": "Barbell back squat"
      },
      "synonyms": {
        "pt-BR": [
          "agachamento com barra"
        ],
        "en-US": [
          "back squat"
        ]
      },
      "primaryMuscles": [
        "quadriceps",
        "glutes"
      ],
      "secondaryMuscles": [
        "hamstrings",
        "lower_back"
      ],
      "equipment": "barbell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Apoie a barra na parte de cima das costas e afaste os pés na largura dos ombros.",
          "Desça levando o quadril para trás e os joelhos na direção dos pés, costas retas.",
          "Suba empurrando o chão até estender quadril e joelhos."
        ],
        "en-US": [
          "Rest the bar on your upper back and stand with feet shoulder-width apart.",
          "Sit down and back, knees tracking over your toes, back flat.",
          "Stand up by pushing the floor until hips and knees are straight."
        ]
      },
      "illustration": null
    },
    {
      "id": "goblet-squat",
      "status": "active",
      "name": {
        "pt-BR": "Agachamento goblet",
        "en-US": "Goblet squat"
      },
      "synonyms": {
        "pt-BR": [
          "agachamento com halter"
        ],
        "en-US": [
          "dumbbell squat"
        ]
      },
      "primaryMuscles": [
        "quadriceps",
        "glutes"
      ],
      "secondaryMuscles": [
        "abs"
      ],
      "equipment": "dumbbell_single",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Segure um halter na vertical junto ao peito, pés na largura dos ombros.",
          "Agache mantendo o peito aberto e os cotovelos entre os joelhos.",
          "Suba empurrando o chão."
        ],
        "en-US": [
          "Hold one dumbbell upright against your chest, feet shoulder-width apart.",
          "Squat down keeping your chest up and elbows inside your knees.",
          "Stand up by pushing the floor."
        ]
      },
      "illustration": null
    },
    {
      "id": "leg-press-45",
      "status": "active",
      "name": {
        "pt-BR": "Leg press 45°",
        "en-US": "45° leg press"
      },
      "synonyms": {
        "pt-BR": [
          "leg press"
        ],
        "en-US": [
          "leg press"
        ]
      },
      "primaryMuscles": [
        "quadriceps",
        "glutes"
      ],
      "secondaryMuscles": [
        "hamstrings"
      ],
      "equipment": "machine",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Sente no aparelho com as costas apoiadas e os pés na plataforma, na largura dos ombros.",
          "Destrave e desça a plataforma até os joelhos formarem cerca de 90°.",
          "Empurre a plataforma sem travar os joelhos no fim."
        ],
        "en-US": [
          "Sit with your back against the pad and feet shoulder-width on the platform.",
          "Unlock and lower the platform until your knees reach about 90°.",
          "Press the platform up without locking your knees."
        ]
      },
      "illustration": null
    },
    {
      "id": "leg-extension",
      "status": "active",
      "name": {
        "pt-BR": "Cadeira extensora",
        "en-US": "Leg extension"
      },
      "synonyms": {
        "pt-BR": [
          "extensora"
        ],
        "en-US": [
          "knee extension"
        ]
      },
      "primaryMuscles": [
        "quadriceps"
      ],
      "secondaryMuscles": [],
      "equipment": "machine",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Sente no aparelho com o rolo sobre a parte de baixo das canelas.",
          "Estenda os joelhos até as pernas ficarem retas.",
          "Desça devagar."
        ],
        "en-US": [
          "Sit on the machine with the pad on your lower shins.",
          "Extend your knees until your legs are straight.",
          "Lower slowly."
        ]
      },
      "illustration": null
    },
    {
      "id": "lying-leg-curl",
      "status": "active",
      "name": {
        "pt-BR": "Mesa flexora",
        "en-US": "Lying leg curl"
      },
      "synonyms": {
        "pt-BR": [
          "flexora"
        ],
        "en-US": [
          "hamstring curl"
        ]
      },
      "primaryMuscles": [
        "hamstrings"
      ],
      "secondaryMuscles": [
        "calves"
      ],
      "equipment": "machine",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Deite de bruços no aparelho com o rolo acima dos calcanhares.",
          "Flexione os joelhos levando os calcanhares em direção ao glúteo.",
          "Desça devagar."
        ],
        "en-US": [
          "Lie face down with the pad just above your heels.",
          "Curl your heels toward your glutes.",
          "Lower slowly."
        ]
      },
      "illustration": null
    },
    {
      "id": "barbell-hip-thrust",
      "status": "active",
      "name": {
        "pt-BR": "Elevação pélvica com barra",
        "en-US": "Barbell hip thrust"
      },
      "synonyms": {
        "pt-BR": [
          "hip thrust"
        ],
        "en-US": [
          "hip thrust"
        ]
      },
      "primaryMuscles": [
        "glutes"
      ],
      "secondaryMuscles": [
        "hamstrings"
      ],
      "equipment": "barbell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Apoie as costas no banco e a barra sobre o quadril, pés no chão.",
          "Eleve o quadril até o tronco ficar alinhado às coxas.",
          "Desça devagar sem encostar o quadril no chão."
        ],
        "en-US": [
          "Rest your upper back on a bench with the bar over your hips, feet flat.",
          "Drive your hips up until your torso lines up with your thighs.",
          "Lower slowly without resting on the floor."
        ]
      },
      "illustration": null
    },
    {
      "id": "romanian-deadlift",
      "status": "active",
      "name": {
        "pt-BR": "Stiff com halteres",
        "en-US": "Dumbbell Romanian deadlift"
      },
      "synonyms": {
        "pt-BR": [
          "stiff",
          "terra romeno"
        ],
        "en-US": [
          "RDL"
        ]
      },
      "primaryMuscles": [
        "hamstrings",
        "glutes"
      ],
      "secondaryMuscles": [
        "lower_back"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Em pé, segure os halteres à frente das coxas, joelhos levemente flexionados.",
          "Leve o quadril para trás e desça os halteres rente às pernas, costas retas.",
          "Volte estendendo o quadril."
        ],
        "en-US": [
          "Stand holding dumbbells in front of your thighs, knees soft.",
          "Push your hips back and lower the dumbbells along your legs, back flat.",
          "Return by extending your hips."
        ]
      },
      "illustration": null
    },
    {
      "id": "walking-lunge",
      "status": "active",
      "name": {
        "pt-BR": "Avanço com halteres",
        "en-US": "Dumbbell walking lunge"
      },
      "synonyms": {
        "pt-BR": [
          "passada",
          "afundo"
        ],
        "en-US": [
          "lunge"
        ]
      },
      "primaryMuscles": [
        "quadriceps",
        "glutes"
      ],
      "secondaryMuscles": [
        "hamstrings"
      ],
      "equipment": "dumbbell_pair",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Segure um halter em cada mão ao lado do corpo.",
          "Dê um passo largo à frente e desça até os dois joelhos formarem cerca de 90°.",
          "Suba e dê o passo seguinte com a outra perna."
        ],
        "en-US": [
          "Hold a dumbbell in each hand at your sides.",
          "Take a long step forward and lower until both knees reach about 90°.",
          "Stand and step forward with the other leg."
        ]
      },
      "illustration": null
    },
    {
      "id": "standing-calf-raise",
      "status": "active",
      "name": {
        "pt-BR": "Panturrilha em pé",
        "en-US": "Standing calf raise"
      },
      "synonyms": {
        "pt-BR": [
          "gêmeos"
        ],
        "en-US": [
          "calf raise"
        ]
      },
      "primaryMuscles": [
        "calves"
      ],
      "secondaryMuscles": [],
      "equipment": "machine",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Fique com a ponta dos pés no degrau e os ombros sob o apoio.",
          "Suba na ponta dos pés o mais alto que puder.",
          "Desça devagar até alongar a panturrilha."
        ],
        "en-US": [
          "Stand with the balls of your feet on the step and shoulders under the pads.",
          "Rise onto your toes as high as you can.",
          "Lower slowly to stretch your calves."
        ]
      },
      "illustration": null
    },
    {
      "id": "plank",
      "status": "active",
      "name": {
        "pt-BR": "Prancha",
        "en-US": "Plank"
      },
      "synonyms": {
        "pt-BR": [
          "prancha abdominal"
        ],
        "en-US": [
          "front plank"
        ]
      },
      "primaryMuscles": [
        "abs"
      ],
      "secondaryMuscles": [
        "lower_back",
        "shoulders"
      ],
      "equipment": "bodyweight",
      "logType": "duration",
      "steps": {
        "pt-BR": [
          "Apoie os antebraços no chão, cotovelos abaixo dos ombros.",
          "Estenda as pernas e mantenha o corpo reto dos ombros aos calcanhares.",
          "Segure a posição pelo tempo da série, respirando normalmente."
        ],
        "en-US": [
          "Rest on your forearms, elbows under your shoulders.",
          "Straighten your legs and hold a straight line from shoulders to heels.",
          "Hold for the set time, breathing normally."
        ]
      },
      "illustration": null
    },
    {
      "id": "crunch",
      "status": "active",
      "name": {
        "pt-BR": "Abdominal supra",
        "en-US": "Crunch"
      },
      "synonyms": {
        "pt-BR": [
          "abdominal"
        ],
        "en-US": [
          "sit-up crunch"
        ]
      },
      "primaryMuscles": [
        "abs"
      ],
      "secondaryMuscles": [],
      "equipment": "bodyweight",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Deite de costas com os joelhos flexionados e os pés no chão.",
          "Tire os ombros do chão contraindo o abdômen, sem puxar o pescoço.",
          "Desça devagar."
        ],
        "en-US": [
          "Lie on your back with knees bent and feet flat.",
          "Lift your shoulders by contracting your abs, without pulling your neck.",
          "Lower slowly."
        ]
      },
      "illustration": null
    },
    {
      "id": "hanging-leg-raise",
      "status": "active",
      "name": {
        "pt-BR": "Elevação de pernas na barra",
        "en-US": "Hanging leg raise"
      },
      "synonyms": {
        "pt-BR": [
          "elevação de pernas"
        ],
        "en-US": [
          "leg raise"
        ]
      },
      "primaryMuscles": [
        "abs"
      ],
      "secondaryMuscles": [
        "forearms"
      ],
      "equipment": "bodyweight",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Pendure-se na barra com os braços estendidos.",
          "Eleve as pernas até a altura do quadril, sem balançar.",
          "Desça devagar."
        ],
        "en-US": [
          "Hang from the bar with straight arms.",
          "Raise your legs to hip height without swinging.",
          "Lower slowly."
        ]
      },
      "illustration": null
    },
    {
      "id": "back-extension",
      "status": "active",
      "name": {
        "pt-BR": "Extensão lombar",
        "en-US": "Back extension"
      },
      "synonyms": {
        "pt-BR": [
          "hiperextensão"
        ],
        "en-US": [
          "hyperextension"
        ]
      },
      "primaryMuscles": [
        "lower_back"
      ],
      "secondaryMuscles": [
        "glutes",
        "hamstrings"
      ],
      "equipment": "machine",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Apoie o quadril no aparelho e prenda os calcanhares.",
          "Desça o tronco com as costas retas.",
          "Suba até o tronco alinhar com as pernas, sem passar dessa linha."
        ],
        "en-US": [
          "Rest your hips on the pad and lock your heels.",
          "Lower your torso with a flat back.",
          "Rise until your torso lines up with your legs, not beyond."
        ]
      },
      "illustration": null
    },
    {
      "id": "kettlebell-swing",
      "status": "active",
      "name": {
        "pt-BR": "Swing com kettlebell",
        "en-US": "Kettlebell swing"
      },
      "synonyms": {
        "pt-BR": [
          "swing"
        ],
        "en-US": [
          "kb swing"
        ]
      },
      "primaryMuscles": [
        "glutes",
        "hamstrings"
      ],
      "secondaryMuscles": [
        "back",
        "shoulders",
        "abs"
      ],
      "equipment": "kettlebell",
      "logType": "weight_reps",
      "steps": {
        "pt-BR": [
          "Fique com os pés um pouco além da largura dos ombros e o kettlebell à frente.",
          "Leve o kettlebell entre as pernas levando o quadril para trás.",
          "Estenda o quadril com força para balançar o kettlebell até a altura do peito."
        ],
        "en-US": [
          "Stand with feet just wider than shoulders and the kettlebell in front.",
          "Hike it between your legs by pushing your hips back.",
          "Snap your hips forward to swing it to chest height."
        ]
      },
      "illustration": null
    },
    {
      "id": "band-pull-apart",
      "status": "active",
      "name": {
        "pt-BR": "Abertura com elástico",
        "en-US": "Band pull-apart"
      },
      "synonyms": {
        "pt-BR": [
          "crucifixo inverso com elástico"
        ],
        "en-US": [
          "pull-apart"
        ]
      },
      "primaryMuscles": [
        "shoulders"
      ],
      "secondaryMuscles": [
        "back"
      ],
      "equipment": "band",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Segure o elástico à frente do peito, braços estendidos.",
          "Abra os braços afastando as mãos até o elástico tocar o peito.",
          "Volte devagar."
        ],
        "en-US": [
          "Hold the band in front of your chest, arms straight.",
          "Pull your hands apart until the band touches your chest.",
          "Return slowly."
        ]
      },
      "illustration": null
    },
    {
      "id": "burpee",
      "status": "active",
      "name": {
        "pt-BR": "Burpee",
        "en-US": "Burpee"
      },
      "synonyms": {
        "pt-BR": [],
        "en-US": []
      },
      "primaryMuscles": [
        "full_body"
      ],
      "secondaryMuscles": [
        "cardio"
      ],
      "equipment": "bodyweight",
      "logType": "reps",
      "steps": {
        "pt-BR": [
          "Agache e apoie as mãos no chão.",
          "Leve os pés para trás até a prancha, volte os pés para perto das mãos.",
          "Salte com os braços acima da cabeça."
        ],
        "en-US": [
          "Squat and place your hands on the floor.",
          "Jump your feet back to a plank, then back to your hands.",
          "Jump up with your arms overhead."
        ]
      },
      "illustration": null
    },
    {
      "id": "running",
      "status": "active",
      "name": {
        "pt-BR": "Corrida",
        "en-US": "Running"
      },
      "synonyms": {
        "pt-BR": [
          "correr"
        ],
        "en-US": [
          "run",
          "jog"
        ]
      },
      "primaryMuscles": [
        "cardio"
      ],
      "secondaryMuscles": [
        "quadriceps",
        "calves"
      ],
      "equipment": "other",
      "logType": "distance_duration",
      "steps": {
        "pt-BR": [
          "Aqueça com 5 minutos de caminhada.",
          "Corra no ritmo do treino, respirando de forma confortável.",
          "Termine com 5 minutos de caminhada leve."
        ],
        "en-US": [
          "Warm up with 5 minutes of walking.",
          "Run at your target pace, breathing comfortably.",
          "Cool down with 5 minutes of easy walking."
        ]
      },
      "illustration": null
    },
    {
      "id": "treadmill-walk",
      "status": "active",
      "name": {
        "pt-BR": "Caminhada na esteira",
        "en-US": "Treadmill walk"
      },
      "synonyms": {
        "pt-BR": [
          "esteira"
        ],
        "en-US": [
          "treadmill"
        ]
      },
      "primaryMuscles": [
        "cardio"
      ],
      "secondaryMuscles": [
        "calves"
      ],
      "equipment": "machine",
      "logType": "distance_duration",
      "steps": {
        "pt-BR": [
          "Suba na esteira com ela parada e ajuste a velocidade aos poucos.",
          "Caminhe olhando à frente, sem se apoiar nas barras.",
          "Reduza a velocidade antes de parar."
        ],
        "en-US": [
          "Step on the stopped treadmill and increase the speed gradually.",
          "Walk looking ahead, without leaning on the rails.",
          "Slow down before stopping."
        ]
      },
      "illustration": null
    },
    {
      "id": "stationary-bike",
      "status": "active",
      "name": {
        "pt-BR": "Bicicleta ergométrica",
        "en-US": "Stationary bike"
      },
      "synonyms": {
        "pt-BR": [
          "bike",
          "spinning"
        ],
        "en-US": [
          "exercise bike"
        ]
      },
      "primaryMuscles": [
        "cardio"
      ],
      "secondaryMuscles": [
        "quadriceps"
      ],
      "equipment": "machine",
      "logType": "distance_duration",
      "steps": {
        "pt-BR": [
          "Ajuste o banco na altura do quadril.",
          "Pedale no ritmo do treino, com o tronco estável.",
          "Reduza a carga nos últimos minutos."
        ],
        "en-US": [
          "Set the seat at hip height.",
          "Pedal at your target pace with a steady torso.",
          "Lower the resistance for the last few minutes."
        ]
      },
      "illustration": null
    },
    {
      "id": "rowing-machine",
      "status": "active",
      "name": {
        "pt-BR": "Remo ergômetro",
        "en-US": "Rowing machine"
      },
      "synonyms": {
        "pt-BR": [
          "remo"
        ],
        "en-US": [
          "rower",
          "erg"
        ]
      },
      "primaryMuscles": [
        "cardio"
      ],
      "secondaryMuscles": [
        "back",
        "quadriceps"
      ],
      "equipment": "machine",
      "logType": "distance_duration",
      "steps": {
        "pt-BR": [
          "Sente com os pés presos e segure a manopla com os braços estendidos.",
          "Empurre com as pernas, depois incline o tronco e puxe a manopla até o abdômen.",
          "Volte na ordem inversa: braços, tronco e pernas."
        ],
        "en-US": [
          "Sit with feet strapped and hold the handle with straight arms.",
          "Drive with your legs, lean back, then pull the handle to your belly.",
          "Return in reverse: arms, torso, legs."
        ]
      },
      "illustration": null
    },
    {
      "id": "freestyle-swim",
      "status": "active",
      "name": {
        "pt-BR": "Natação estilo livre",
        "en-US": "Freestyle swimming"
      },
      "synonyms": {
        "pt-BR": [
          "nadar",
          "crawl"
        ],
        "en-US": [
          "swim",
          "front crawl"
        ]
      },
      "primaryMuscles": [
        "cardio"
      ],
      "secondaryMuscles": [
        "back",
        "shoulders"
      ],
      "equipment": "other",
      "logType": "distance_duration",
      "steps": {
        "pt-BR": [
          "Aqueça com 100 a 200 m em ritmo leve.",
          "Nade a distância da série no ritmo do treino, respirando a cada 2 ou 3 braçadas.",
          "Solte com 100 m em ritmo leve."
        ],
        "en-US": [
          "Warm up with 100–200 m at an easy pace.",
          "Swim the set distance at your target pace, breathing every 2 or 3 strokes.",
          "Cool down with 100 m easy."
        ]
      },
      "illustration": null
    },
    {
      "id": "jump-rope",
      "status": "active",
      "name": {
        "pt-BR": "Pular corda",
        "en-US": "Jump rope"
      },
      "synonyms": {
        "pt-BR": [
          "corda"
        ],
        "en-US": [
          "skipping"
        ]
      },
      "primaryMuscles": [
        "cardio"
      ],
      "secondaryMuscles": [
        "calves"
      ],
      "equipment": "other",
      "logType": "duration",
      "steps": {
        "pt-BR": [
          "Segure os cabos com os cotovelos junto ao corpo.",
          "Gire a corda com os punhos e salte baixo, na ponta dos pés.",
          "Mantenha o ritmo pelo tempo da série."
        ],
        "en-US": [
          "Hold the handles with elbows close to your body.",
          "Turn the rope with your wrists and jump low on the balls of your feet.",
          "Keep the rhythm for the set time."
        ]
      },
      "illustration": null
    }
  ]
};
