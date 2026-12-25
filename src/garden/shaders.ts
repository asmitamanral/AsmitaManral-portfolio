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
      uTop: { value: new THREE.Color('#243154') },
      uMid: { value: new THREE.Color('#465178') },
      uHorizon: { value: new THREE.Color('#c9a6b3') },
      uAuroraA: { value: new THREE.Color('#7bbcd4') },
      uAuroraB: { value: new THREE.Color('#e6a8c6') },
      uMoonDir: { value: new THREE.Vector3(0.08, 0.23, -0.97).normalize() },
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
        vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.40, h));
        sky = mix(sky, uTop, smoothstep(0.28, 0.92, h));

        // Soft drifting Milky Way / twilight nebula veil overhead
        float nebBand = exp(-pow((d.x * 0.72 + d.y * 0.65 - 0.16) * 2.6, 2.0));
        float nebNoise = noise(d.xz * 3.8 + vec2(1.2, -0.8)) * 0.65 + noise(d.xy * 7.2 - vec2(0.5)) * 0.35;
        float nebMask = nebBand * smoothstep(0.28, 0.85, nebNoise) * smoothstep(0.08, 0.34, d.y);
        sky += mix(uAuroraA, uAuroraB, nebNoise) * nebMask * 0.13;

        // Soft drifting watercolor clouds near horizon
        vec2 cloudUv = d.xz / (max(d.y, 0.08) + 0.22) * 1.45 + vec2(uTime * 0.009, uTime * 0.003);
        float c1 = noise(cloudUv);
        float c2 = noise(cloudUv * 2.15 - vec2(uTime * 0.005, 0.0));
        float clouds = smoothstep(0.48, 0.85, c1 * 0.65 + c2 * 0.35) * smoothstep(0.01, 0.22, d.y) * (1.0 - smoothstep(0.30, 0.68, d.y));
        float cloudRim = pow(max(dot(d, uMoonDir), 0.0), 4.0);
        vec3 cloudCol = mix(uHorizon * 0.95, vec3(0.98, 0.91, 0.92), 0.38 + cloudRim * 0.45);
        sky = mix(sky, cloudCol, clouds * 0.30);

        // Serene shimmering twilight aurora ribbons
        float waveA = sin(d.x * 4.5 + uTime * 0.16 + sin(d.z * 3.0 - uTime * 0.09) * 1.3);
        float waveB = cos(d.x * 3.4 - uTime * 0.12 + d.z * 2.4);
        float band = smoothstep(0.14, 0.42, d.y) * (1.0 - smoothstep(0.48, 0.86, d.y));
        float ribbonA = smoothstep(0.28, 0.96, 0.52 + 0.48 * waveA) * band;
        float ribbonB = smoothstep(0.34, 0.98, 0.48 + 0.52 * waveB) * band;
        sky += uAuroraA * ribbonA * 0.12 + uAuroraB * ribbonB * 0.10;

        // Luminous warm moon atmospheric scatter halo
        float moonAmt = max(dot(d, uMoonDir), 0.0);
        sky += vec3(1.0, 0.93, 0.86) * pow(moonAmt, 24.0) * 0.26;
        sky += vec3(0.98, 0.84, 0.90) * pow(moonAmt, 5.5) * 0.09;

        // Delicate twinkling multi-hue stars in upper sky
        vec2 starUv = d.xz / (d.y + 0.18);
        vec2 starCell = floor(starUv * 48.0);
        float starSeed = hash21(starCell);
        if (starSeed > 0.964 && d.y > 0.10) {
          vec2 cellPos = fract(starUv * 48.0) - 0.5;
          float starDot = smoothstep(0.36, 0.04, length(cellPos));
          float twinkle = 0.45 + 0.55 * sin(uTime * (1.8 + starSeed * 3.4) + starSeed * 43.0);
          vec3 starCol = mix(vec3(0.84, 0.92, 1.0), vec3(1.0, 0.93, 0.82), fract(starSeed * 17.3));
          sky += starCol * starDot * twinkle * smoothstep(0.10, 0.34, d.y) * 0.95;
        }

        // Occasional delicate shooting star streak
        float cycle = fract(uTime * 0.09);
        float meteorWin = smoothstep(0.0, 0.025, cycle) * smoothstep(0.16, 0.05, cycle);
        if (meteorWin > 0.001 && d.y > 0.22 && d.z < -0.25) {
          vec2 mStart = vec2(0.36 - cycle * 2.2, 0.58 - cycle * 0.78);
          vec2 mDelta = d.xy - mStart;
          float along = clamp(dot(mDelta, normalize(vec2(-0.92, -0.34))), -0.14, 0.0);
          vec2 closest = mStart + normalize(vec2(-0.92, -0.34)) * along;
          float mDist = length(d.xy - closest);
          float trail = smoothstep(0.008, 0.0, mDist) * (1.0 + along / 0.14);
          sky += vec3(1.0, 0.95, 0.88) * trail * meteorWin * 0.9;
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

/**
 * Custom GLSL water shader featuring:
 * - Layered animated wave displacement
 * - Dual-scrolling tangent-space normal map perturbation
 * - Schlick Fresnel sky, aurora & moon reflection
 * - Multi-octave animated Voronoi/interference caustics
 * - Soft shore-line ripple glow near water banks
 * - Half-vector moonlight specular path & horizon mist fade
 */
export function createWaterMaterial(waterNormal: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uNormalMap: { value: waterNormal },
      uDeep: { value: new THREE.Color('#122624') },
      uShallow: { value: new THREE.Color('#294c47') },
      uGlow: { value: new THREE.Color('#f2c8d8') },
      uSkyHorizon: { value: new THREE.Color('#c9a6b3') },
      uSkyTop: { value: new THREE.Color('#243154') },
      uAurora: { value: new THREE.Color('#7bbcd4') },
      uMoonDir: { value: new THREE.Vector3(0.08, 0.23, -0.97).normalize() },
      uMoonColor: { value: new THREE.Color('#fff2dc') },
      uLanternGlow: { value: new THREE.Vector3(0, 0, 0) },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float wA = sin(pos.x * 0.26 + uTime * 1.15 + pos.z * 0.08) * 0.032;
        float wB = cos(pos.z * 0.22 - uTime * 0.92 + sin(pos.x * 0.14) * 1.2) * 0.028;
        float wC = sin((pos.x - pos.z) * 0.42 + uTime * 1.6) * 0.014;
        pos.y += wA + wB + wC;
        vWave = wA + wB + wC;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uNormalMap;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uGlow;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSkyTop;
      uniform vec3 uAurora;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform vec3 uLanternGlow;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        vec2 p = vWorldPos.xz;

        // Dual-scrolling procedural normal map perturbation
        vec2 uv1 = p * 0.055 + vec2(uTime * 0.016, -uTime * 0.011);
        vec2 uv2 = p * 0.095 + vec2(-uTime * 0.014, uTime * 0.019);
        vec3 n1 = texture2D(uNormalMap, uv1).rgb * 2.0 - 1.0;
        vec3 n2 = texture2D(uNormalMap, uv2).rgb * 2.0 - 1.0;
        // Combine into world-space water normal (Y-up plane)
        vec2 nGrad = (n1.xy + n2.xy) * 0.34;
        vec3 N = normalize(vec3(nGrad.x, 1.0, nGrad.y));

        vec3 V = normalize(cameraPosition - vWorldPos);
        float NoV = max(dot(N, V), 0.0);

        // Schlick Fresnel reflection factor
        float fresnel = 0.06 + 0.94 * pow(clamp(1.0 - NoV, 0.0, 1.0), 3.6);

        // Animated dual-layer water caustics
        vec2 cp1 = p * 0.38 + n1.xy * 0.55 + vec2(uTime * 0.14, -uTime * 0.09);
        vec2 cp2 = p * 0.52 - n2.xy * 0.48 + vec2(-uTime * 0.11, uTime * 0.13);
        float cA = abs(sin(cp1.x * 1.9 + sin(cp1.y * 1.5)) + cos(cp1.y * 1.7));
        float cB = abs(sin(cp2.x * 1.6) + cos(cp2.y * 2.1 - sin(cp2.x * 1.4)));
        float caustic = pow(clamp(1.0 - min(cA, cB) * 0.55, 0.0, 1.0), 4.0);

        // Subtle shallow subsurface glow toward banks/center path
        float bankProx = smoothstep(14.0, 3.0, abs(p.x - sin(p.y * 0.04) * 3.0));
        float baseMix = clamp(vWave * 4.5 + 0.45 + bankProx * 0.28, 0.0, 1.0);
        vec3 waterCol = mix(uDeep, uShallow, baseMix * 0.72);

        // Reflected sky & aurora tint
        vec3 R = reflect(-V, N);
        vec3 skyRefl = mix(uSkyHorizon, uSkyTop, clamp(R.y * 1.4, 0.0, 1.0));
        float auroraBand = smoothstep(0.5, 0.98, sin(p.x * 0.08 + p.y * 0.04 + uTime * 0.22 + n1.x * 1.5) * 0.5 + 0.5);
        skyRefl += uAurora * auroraBand * 0.26;
        vec3 col = mix(waterCol, skyRefl * 0.82, clamp(fresnel * 0.72, 0.0, 0.78));

        // Add caustics & delicate shoreline ripple foam
        col += uGlow * caustic * (0.14 + bankProx * 0.14);
        float foamWave = smoothstep(0.76, 0.98, sin(p.x * 1.1 + n1.x * 2.5 + uTime * 1.3) * 0.5 + 0.5);
        col = mix(col, mix(uGlow, vec3(1.0), 0.65), bankProx * foamWave * 0.08);

        // Crisp Blinn-Phong moonlight specular path & glistening sparkle glints
        vec3 H = normalize(uMoonDir + V);
        float specTight = pow(max(dot(N, H), 0.0), 140.0);
        float specBroad = pow(max(dot(N, H), 0.0), 18.0);
        col += uMoonColor * (specTight * 0.95 + specBroad * 0.22);

        // Warm companion/lantern reflection pool on water directly beneath player
        float lDist = length(p - uLanternGlow.xz);
        float lPool = exp(-lDist * lDist * 0.055);
        col += vec3(1.0, 0.78, 0.52) * lPool * (0.16 + caustic * 0.12);

        // Subtle atmospheric horizon mist fade
        float dist = length(cameraPosition - vWorldPos);
        float haze = smoothstep(50.0, 195.0, dist);
        col = mix(col, uSkyHorizon * 0.70, haze * 0.48);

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
        col += vec3(0.24) * streaks;
        float alpha = (0.34 + 0.36 * streaks + 0.28 * mist) * edgeFade;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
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
        float alpha = ring * 0.28 * smoothstep(0.0, 0.16, vUv.y);
        gl_FragColor = vec4(mix(uColor, vec3(1.0, 0.98, 1.0), 0.38), alpha);
      }
    `,
  });
}

/**
 * Soft additive volumetric light shaft / moonbeam cone shader for hero sanctums.
 */
export function createLightShaftMaterial(colorHex = '#fff0dd', opacity = 0.11): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        float edge = pow(abs(dot(normalize(vNormalV), normalize(vViewPos))), 1.5);
        float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float shimmer = 0.85 + 0.15 * sin(vUv.x * 18.0 + uTime * 0.65);
        gl_FragColor = vec4(uColor, edge * vert * shimmer * uOpacity);
      }
    `,
  });
}

/**
 * Cinema-grade storybook color grading shader:
 * - Exposure bias & soft highlight shoulder rolloff
 * - Split-tone lift (cool shadow tint) & gain (warm highlight tint)
 * - Contrast curve & luminance-preserving saturation/vibrance
 * - Dreamy pastel edge vignette & whisper-fine film grain
 */
export const StorybookFinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uExposure: { value: 1.04 },
    uContrast: { value: 1.05 },
    uSaturation: { value: 1.12 },
    uShadowTint: { value: new THREE.Color(0.95, 0.92, 1.03) },
    uHighlightTint: { value: new THREE.Color(1.04, 1.00, 0.96) },
    uVignette: { value: 0.24 },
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
    uniform float uExposure;
    uniform float uContrast;
    uniform float uSaturation;
    uniform vec3 uShadowTint;
    uniform vec3 uHighlightTint;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb * uExposure;

      // Soft ethereal pastel floor so shadows remain velvety, never crushed black
      col = max(col, vec3(0.022, 0.018, 0.036));

      // Gentle filmic highlight shoulder rolloff
      col = col / (col + vec3(1.18)) * 1.98;

      // Split-tone color grading (lift cool shadows, warm luminous highlights)
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float shadowMask = 1.0 - smoothstep(0.08, 0.55, luma);
      float highMask = smoothstep(0.45, 0.95, luma);
      col *= mix(vec3(1.0), uShadowTint, shadowMask * 0.52);
      col *= mix(vec3(1.0), uHighlightTint, highMask * 0.44);

      // Balanced S-curve contrast around mid-grey
      col = clamp((col - 0.5) * uContrast + 0.5, 0.0, 1.0);

      // Luminance-preserving vibrance/saturation boost
      float postLuma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(postLuma), col, uSaturation);

      // Soft pastel vignette
      vec2 d = vUv - 0.5;
      float vig = smoothstep(0.88, 0.24, length(d));
      col = mix(col * (1.0 - uVignette * 0.65) * vec3(0.95, 0.92, 1.0), col, vig);

      // Whisper-light animated film/washi paper grain
      float grain = fract(sin(dot(vUv * 540.0 + fract(uTime) * 13.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      col += grain * 0.012;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};
