// ModuleScene (05-design/design-system/componentes/3-aprovado/ModuleScene): eight shapes that go from one drawing to the
// next. The positions, colors and motion live in the generated CSS (`scenes.json`); here only the shapes, in paint order.

const SHAPES = ['n', 'd1', 'a', 'c', 'b', 'd2', 'd3', 'd4'] as const;

export type ModuleSceneName = 'welcome' | 'family' | 'nutrition' | 'health' | 'tasks-calendar' | 'assistant' | 'menu-recipes' | 'menu-pot' | 'menu-scale' | 'menu-week';

export interface ModuleSceneProps {
  /** Changing it takes the same shapes to the new drawing, from wherever they are. */
  readonly scene: ModuleSceneName;
  /** Shows the scene finished, without motion. The system's reduced motion does the same on its own. */
  readonly still?: boolean;
}

/** Decorative: what it draws is said by the title and the text next to it. */
export function ModuleScene({ scene, still = false }: ModuleSceneProps) {
  return (
    <svg className={still ? 'mfp-module-scene mfp-module-scene--still' : 'mfp-module-scene'} data-scene={scene} viewBox="0 0 320 280" aria-hidden="true" focusable="false">
      {SHAPES.map((shape) => (
        <rect key={shape} className={`mfp-module-scene__${shape}`} />
      ))}
    </svg>
  );
}
