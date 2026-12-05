// Legacy Java Zombie skin atlas: source image is 64x64, painted area is 64x32.
// All rectangles are PNG pixel coordinates (origin at top-left).
export const TEXTURE_SIZE = [64, 64];

export const ZOMBIE_UV = {
  head: {
    right:{x:0,y:8,width:8,height:8}, left:{x:16,y:8,width:8,height:8},
    top:{x:8,y:0,width:8,height:8}, bottom:{x:16,y:0,width:8,height:8},
    front:{x:8,y:8,width:8,height:8}, back:{x:24,y:8,width:8,height:8}
  },
  body: {
    right:{x:16,y:20,width:4,height:12}, left:{x:28,y:20,width:4,height:12},
    top:{x:20,y:16,width:8,height:4}, bottom:{x:28,y:16,width:8,height:4},
    front:{x:20,y:20,width:8,height:12}, back:{x:32,y:20,width:8,height:12}
  },
  arm: {
    right:{x:40,y:20,width:4,height:12}, left:{x:48,y:20,width:4,height:12},
    top:{x:44,y:16,width:4,height:4}, bottom:{x:48,y:16,width:4,height:4},
    front:{x:44,y:20,width:4,height:12}, back:{x:52,y:20,width:4,height:12}
  },
  leg: {
    right:{x:0,y:20,width:4,height:12}, left:{x:8,y:20,width:4,height:12},
    top:{x:4,y:16,width:4,height:4}, bottom:{x:8,y:16,width:4,height:4},
    front:{x:4,y:20,width:4,height:12}, back:{x:12,y:20,width:4,height:12}
  }
};

export function regionToUV(region, width=64, height=64) {
  const insetU = 0.001;
  const insetV = 0.001;
  return {
    u0: region.x / width + insetU,
    u1: (region.x + region.width) / width - insetU,
    v0: 1 - (region.y + region.height) / height + insetV,
    v1: 1 - region.y / height - insetV
  };
}

// Java Skeleton 64x32 atlas. Kept separate from Zombie: the limbs are narrower.
export const SKELETON_UV = {
  head: {
    right:{x:0,y:8,width:8,height:8}, left:{x:16,y:8,width:8,height:8},
    top:{x:8,y:0,width:8,height:8}, bottom:{x:16,y:0,width:8,height:8},
    front:{x:8,y:8,width:8,height:8}, back:{x:24,y:8,width:8,height:8}
  },
  body: {
    right:{x:16,y:20,width:4,height:12}, left:{x:28,y:20,width:4,height:12},
    top:{x:20,y:16,width:8,height:4}, bottom:{x:28,y:16,width:8,height:4},
    front:{x:20,y:20,width:8,height:12}, back:{x:32,y:20,width:8,height:12}
  },
  arm: {
    right:{x:40,y:20,width:2,height:12}, left:{x:44,y:20,width:2,height:12},
    top:{x:42,y:16,width:2,height:4}, bottom:{x:44,y:16,width:2,height:4},
    front:{x:42,y:20,width:2,height:12}, back:{x:46,y:20,width:2,height:12}
  },
  leg: {
    right:{x:0,y:20,width:2,height:12}, left:{x:4,y:20,width:2,height:12},
    top:{x:2,y:16,width:2,height:4}, bottom:{x:4,y:16,width:2,height:4},
    front:{x:2,y:20,width:2,height:12}, back:{x:6,y:20,width:2,height:12}
  }
};
