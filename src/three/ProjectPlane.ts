import {
  BufferGeometry,
  DoubleSide,
  Mesh,
  ShaderMaterial,
  Uniform,
  Vector2,
} from "three";
import type { ProjectItem } from "@/data/content";
import { lerp } from "@/utils/lenis";
import type { Experience } from "./Experience";
import type { Controls } from "./Controls";
import type { Time } from "./Time";

const vertexShader = `varying vec2 vUv;
varying vec3 vWorldPosition;
#define PI 3.14159265359
uniform float uScrollSpeed;

void main() {
  vec3 worldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  vec3 newPosition = position;
  newPosition.z = sin(uv.x * PI) * 0.2;
  vec4 modelPosition = modelMatrix * vec4(newPosition, 1.0);
  vec4 viewPosition = viewMatrix * modelPosition;
  viewPosition.x += pow(worldPosition.y, 2.0) * 0.1;
  viewPosition.x += sin(uv.y * PI) * uScrollSpeed * 2.0;
  vec4 projectedPosition = projectionMatrix * viewPosition;
  gl_Position = projectedPosition;
  vUv = uv;
}`;

const fragmentShader = `uniform sampler2D uTexture;
uniform float uColorStrength;
uniform float uZoom;
uniform vec2 uPlaneSizes;
uniform vec2 uImageSizes;
uniform float uRevealProgress;
varying vec2 vUv;

float roundedRectSDF(vec2 uv, vec2 size, float radius) {
  vec2 d = abs(uv - 0.5) - size * 0.5 + radius;
  return length(max(d, 0.0)) - radius;
}

void main() {
  vec2 ratio = vec2(
    min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
    min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
  );
  vec2 uv = vec2(
    vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );
  vec2 zoomedUv = (uv - 0.5) / uZoom + 0.5;

  vec4 color;
  if (gl_FrontFacing) {
    color = texture2D(uTexture, zoomedUv);
    color = mix(color, vec4(0.0, 0.0, 0.0, 1.0), uColorStrength);
  } else {
    float offset = 40.0 / 1024.0;
    vec4 c = vec4(0.0);
    c += texture2D(uTexture, uv + vec2(-offset, -offset)) * 1.0;
    c += texture2D(uTexture, uv + vec2( 0.0,    -offset)) * 2.0;
    c += texture2D(uTexture, uv + vec2( offset, -offset)) * 1.0;
    c += texture2D(uTexture, uv + vec2(-offset,  0.0))   * 2.0;
    c += texture2D(uTexture, uv)                         * 4.0;
    c += texture2D(uTexture, uv + vec2( offset,  0.0))   * 2.0;
    c += texture2D(uTexture, uv + vec2(-offset,  offset)) * 1.0;
    c += texture2D(uTexture, uv + vec2( 0.0,     offset)) * 2.0;
    c += texture2D(uTexture, uv + vec2( offset,  offset)) * 1.0;
    c /= 16.0;
    color = c;
  }

  float reveal = clamp(uRevealProgress, 0.0, 1.0);
  vec2 revealSize = vec2(reveal);
  float baseRadius = 0.05;
  float radius = baseRadius * reveal;
  float sdf = roundedRectSDF(vUv, revealSize, radius);
  float edge = 0.002;
  float alpha = 1.0 - smoothstep(0.0, edge, sdf);
  alpha *= smoothstep(0.1, 1.0, uRevealProgress);

  gl_FragColor = vec4(color.rgb, alpha);
}`;

export class ProjectPlane extends Mesh<BufferGeometry, ShaderMaterial> {
  experience: Experience;
  project: ProjectItem;
  controls: Controls;
  time: Time;
  projectsCount: number;
  index: number;
  isHovered = false;
  hoverProgress = 0;
  hoverTarget = 0;
  baseScaleX = 1.7;
  baseScaleY = 1;
  isHidden = true;
  hiddenProgress = 1;
  hiddenTarget = 1;
  verticalGap = 0.5;
  angleGap = 0.85;
  baseRadius = 2;
  centerIndex: number;

  constructor(
    experience: Experience,
    index: number,
    project: ProjectItem,
    projectsCount: number,
    geometry: BufferGeometry
  ) {
    super();
    this.experience = experience;
    this.controls = experience.controls;
    this.time = experience.time;
    this.project = project;
    this.index = index;
    this.projectsCount = projectsCount;
    this.centerIndex = Math.floor(this.projectsCount / 2);
    this.geometry = geometry;
    this.scale.set(this.baseScaleX, this.baseScaleY, 1);

    const textureKey = project.title.replace(/\s+/g, "").toLowerCase();
    const texture = experience.resources.items[textureKey];
    if (!texture) {
      throw new Error(`Texture for project "${project.title}" not found in resources.`);
    }

    this.isHidden = true;
    this.material = new ShaderMaterial({
      uniforms: {
        uTexture: new Uniform(texture),
        uColorStrength: new Uniform(0),
        uZoom: new Uniform(1),
        uPlaneSizes: new Uniform(new Vector2(1.7, 1)),
        uImageSizes: new Uniform(
          new Vector2(texture.image?.width || 512, texture.image?.height || 288)
        ),
        uRevealProgress: new Uniform(0),
        uScrollSpeed: new Uniform(0),
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      side: DoubleSide,
    });

    this.experience.scene.add(this);
    this.update();
  }

  reveal() {
    this.isHidden = false;
    this.hiddenTarget = 0;
  }

  hide() {
    this.isHidden = true;
    this.hiddenTarget = 1;
  }

  setHovered(val: boolean) {
    this.isHovered = val;
    this.hoverTarget = val ? 1 : 0;
  }

  update() {
    const dt = this.time.delta;
    const hideDirection = this.isHidden ? 1.5 : -1.5;
    const hoverLerpRate = this.isHovered ? 0.09 : 0.07;
    const hoverStep = 1 - Math.pow(1 - hoverLerpRate, dt * 0.2);
    this.hoverProgress = lerp(this.hoverProgress, this.hoverTarget, hoverStep);

    const hiddenStep = 1 - Math.pow(1 - 0.05, dt * 0.15);
    this.hiddenProgress = lerp(
      this.hiddenProgress,
      this.hiddenTarget,
      hiddenStep
    );

    let offsetIndex = this.index - this.controls.scrollOffset;
    offsetIndex =
      ((offsetIndex % this.projectsCount) + this.projectsCount) %
      this.projectsCount;

    const centered = offsetIndex - this.centerIndex;
    const posY =
      centered * this.verticalGap - 0.8 - this.hiddenProgress * hideDirection;
    const radius = this.baseRadius * (1 - this.hiddenProgress / 2);
    const angle = centered * this.angleGap;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    this.position.set(cosA * radius, posY, sinA * radius);
    this.rotation.y = -angle + Math.PI / 2;

    const uniforms = this.material.uniforms;
    uniforms.uColorStrength.value = 0.55 * this.hoverProgress;
    uniforms.uZoom.value = 1 + 0.05 * this.hoverProgress;
    uniforms.uRevealProgress.value = 1 - this.hoverProgress * 0.05;
    uniforms.uRevealProgress.value *= 1 - this.hiddenProgress;
    uniforms.uScrollSpeed.value = this.controls.wheelDeltaY;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.experience.scene.remove(this);
  }
}
