import * as THREE from 'three';

/**
 * Adds a gentle pastel Fresnel rim glow onto standard PBR materials so meshes
 * feel like softly illuminated storybook gouache miniatures.
 */
export function applyStorybookRim(
  material: THREE.MeshStandardMaterial,
  rimColorHex = 0xffeef6,
  strength = 0.24,
  power = 2.6,
): THREE.MeshStandardMaterial {
  const rimColor = new THREE.Color(rimColorHex);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimColor };
    shader.uniforms.uRimStrength = { value: strength };
    shader.uniforms.uRimPower = { value: power };
    shader.fragmentShader =
      `uniform vec3 uRimColor;\nuniform float uRimStrength;\nuniform float uRimPower;\n` +
      shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #include <emissivemap_fragment>
      vec3 rimViewDir = normalize(vViewPosition);
      float rimFresnel = pow(clamp(1.0 - max(dot(rimViewDir, normalize(normal)), 0.0), 0.0, 1.0), uRimPower);
      totalEmissiveRadiance += uRimColor * rimFresnel * uRimStrength;
      `,
    );
  };
  material.customProgramCacheKey = () => `storybook-rim-${rimColorHex.toString(16)}-${strength.toFixed(2)}`;
  return material;
}

export function createSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uTop: { value: new THREE.Color('#6476ba') },
      uMid: { value: new THREE.Color('#a79bd9') },
      uHorizon: { value: new THREE.Color('#f8d2df') },
      uAuroraA: { value: new THREE.Color('#b8f0ff') },
      uAuroraB: { value: new THREE.Color('#ffd4eb') },
      uMoonDir: { value: new THREE.Vector3(0.08, 0.28, -0.95).normalize() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uAuroraA;
      uniform vec3 uAuroraB;
      uniform vec3 uMoonDir;
      varying vec3 vDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 1.15 + 0.06, 0.0, 1.0);
        vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.42, h));
        sky = mix(sky, uTop, smoothstep(0.32, 0.92, h));

        // Soft drifting watercolor clouds near horizon (calmer, not washed out)
        vec2 cloudUv = d.xz / (max(d.y, 0.08) + 0.22) * 1.45 + vec2(uTime * 0.008, uTime * 0.003);
        float c1 = noise(cloudUv);
        float c2 = noise(cloudUv * 2.1 - vec2(uTime * 0.005, 0.0));
        float clouds = smoothstep(0.5, 0.85, c1 * 0.65 + c2 * 0.35) * smoothstep(0.02, 0.24, d.y) * (1.0 - smoothstep(0.32, 0.68, d.y));
        sky = mix(sky, mix(uHorizon, vec3(0.92, 0.87, 0.90), 0.45), clouds * 0.28);

        // Subtle serene twilight aurora ribbons
        float waveA = sin(d.x * 4.5 + uTime * 0.14 + sin(d.z * 3.0 - uTime * 0.08) * 1.2);
        float waveB = cos(d.x * 3.4 - uTime * 0.11 + d.z * 2.2);
        float band = smoothstep(0.14, 0.44, d.y) * (1.0 - smoothstep(0.46, 0.84, d.y));
        float ribbonA = smoothstep(0.3, 0.96, 0.52 + 0.48 * waveA) * band;
        float ribbonB = smoothstep(0.36, 0.98, 0.48 + 0.52 * waveB) * band;
        sky += uAuroraA * ribbonA * 0.10 + uAuroraB * ribbonB * 0.09;

        // Luminous warm moon halo
        float moonAmt = max(dot(d, uMoonDir), 0.0);
        sky += vec3(1.0, 0.92, 0.86) * pow(moonAmt, 18.0) * 0.20;
        sky += vec3(0.96, 0.84, 0.90) * pow(moonAmt, 5.0) * 0.07;

        // Delicate twinkling stars in upper sky
        vec2 starCell = floor(d.xz / (d.y + 0.18) * 44.0);
        float starSeed = hash21(starCell);
        if (starSeed > 0.968 && d.y > 0.12) {
          float twinkle = 0.5 + 0.5 * sin(uTime * (2.0 + starSeed * 3.0) + starSeed * 40.0);
          sky += vec3(1.0, 0.96, 0.88) * twinkle * smoothstep(0.12, 0.36, d.y) * 0.62;
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

export function createWaterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color('#122624') },
      uShallow: { value: new THREE.Color('#294c47') },
      uGlow: { value: new THREE.Color('#f2c8d8') },
      uSkyHorizon: { value: new THREE.Color('#c9a6b3') },
      uAurora: { value: new THREE.Color('#7bbcd4') },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.y += sin(pos.x * 0.28 + uTime * 1.1) * 0.032 + cos(pos.z * 0.24 - uTime * 0.9) * 0.028;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uGlow;
      uniform vec3 uSkyHorizon;
      uniform vec3 uAurora;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec2 p = vWorldPos.xz;
        float w1 = sin(p.x * 0.55 + uTime * 1.1 + cos(p.y * 0.36) * 1.4);
        float w2 = cos(p.y * 0.64 - uTime * 0.92 + sin(p.x * 0.41) * 1.1);
        float ripple = 0.5 + 0.25 * (w1 + w2);

        // Crisp water caustic shimmer lines
        float caustic = pow(max(0.0, sin(p.x * 0.95 + p.y * 0.62 + uTime * 1.1) * cos(p.y * 0.85 - p.x * 0.44 - uTime * 0.8)), 3.0);

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(clamp(1.0 - max(viewDir.y, 0.0), 0.0, 1.0), 2.8);

        vec3 col = mix(uDeep, uShallow, ripple * 0.7 + 0.12);
        col = mix(col, uSkyHorizon * 0.72, fresnel * 0.44);
        col += uGlow * caustic * 0.14;
        col += uAurora * smoothstep(0.6, 0.96, sin(p.x * 0.1 + uTime * 0.25) * 0.5 + 0.5) * 0.08;

        // Subtle mist fade at far horizon
        float dist = length(cameraPosition - vWorldPos);
        float haze = smoothstep(52.0, 190.0, dist);
        col = mix(col, uSkyHorizon * 0.68, haze * 0.42);

        // Delicate moonlight shimmer stripe
        float spark = pow(max(0.0, 1.0 - abs(p.x * 0.065) + w1 * 0.1), 6.0);
        col += vec3(1.0, 0.95, 0.88) * spark * 0.16;

        gl_FragColor = vec4(col, 0.93);
      }
    `,
  });
}

export function createWaterfallMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color('#c7f6f9') },
      uBottomColor: { value: new THREE.Color('#ffeef8') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      varying vec2 vUv;
      void main() {
        float flow1 = sin((vUv.y * 12.0 + uTime * 3.4) + sin(vUv.x * 16.0) * 1.1);
        float flow2 = cos((vUv.y * 18.0 + uTime * 4.7) - vUv.x * 12.0);
        float streaks = smoothstep(-0.2, 0.85, flow1 * 0.55 + flow2 * 0.45);
        float edgeFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float mist = smoothstep(0.32, 0.0, vUv.y);
        vec3 col = mix(uTopColor, uBottomColor, 1.0 - vUv.y * 0.72);
        col += vec3(0.18) * streaks;
        float alpha = (0.34 + 0.36 * streaks + 0.28 * mist) * edgeFade;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
      }
    `,
  });
}

export function createPortalVeilMaterial(colorHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        vec2 c = vUv - vec2(0.5, 0.46);
        float r = length(c * vec2(1.15, 0.92));
        float swirl = 0.5 + 0.5 * sin(atan(c.y, c.x) * 4.0 + uTime * 1.4 - r * 7.5);
        float ring = smoothstep(0.54, 0.34, r) * (0.35 + 0.65 * swirl);
        float alpha = ring * 0.24 * smoothstep(0.0, 0.16, vUv.y);
        gl_FragColor = vec4(mix(uColor, vec3(1.0, 0.98, 1.0), 0.35), alpha);
      }
    `,
  });
}

export const StorybookFinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;
      // Soft ethereal pastel lift — keeps shadows dreamy, never harsh black
      col = max(col, vec3(0.025, 0.02, 0.036));
      // Gentle dreamy warmth vignette at edges (subtle, never darkens screen)
      vec2 d = vUv - 0.5;
      float vig = smoothstep(0.86, 0.28, length(d));
      col = mix(col * vec3(0.95, 0.92, 0.98), col, vig);
      // Whisper-light paper texture grain
      float grain = fract(sin(dot(vUv * 540.0 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      col += grain * 0.014;
      gl_FragColor = vec4(col, tex.a);
    }
  `,
};
