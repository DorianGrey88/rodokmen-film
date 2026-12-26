/** Props, které dostává každá scéna. Délku předává kompozice (uvnitř <Series> ji useVideoConfig nezná). */
export type SceneProps = {
  sceneId: string;
  durationInFrames: number;
  /** Scéna přehraná samostatně (ne uvnitř celého filmu): smí si pustit záložní hudbu epochy. */
  standalone?: boolean;
};
