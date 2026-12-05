// Mob definitions are data only. Each mob owns its texture size, UV atlas and body-part dimensions.
export const MOB_REGISTRY = {
  zombie: {
    id: 'zombie', label: 'Zombie', texture: '../textures/zombie.png', textureSize: [64, 64],
    model: 'humanoid', bodyWidth: 8, armWidth: 4, legWidth: 4,
    uv: 'zombie'
  },
  skeleton: {
    id: 'skeleton', label: 'Skeleton', texture: '../textures/skeleton.png', textureSize: [64, 32],
    model: 'humanoid', bodyWidth: 8, armWidth: 2, legWidth: 2,
    uv: 'skeleton'
  }
};
