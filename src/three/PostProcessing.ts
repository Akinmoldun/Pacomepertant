import { Color } from "three";
import { ClearPass } from "three/examples/jsm/postprocessing/ClearPass.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import type { Experience } from "./Experience";

const PPnoiseVertexShader = `
varying vec2 vUv;
void main(){
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vUv = uv;
}`;

const PPnoiseFragmentShader = `
uniform sampler2D tDiffuse;
uniform vec3 uFillColor;
varying vec2 vUv;

float remap(float value, float min1, float max1, float min2, float max2) {
  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
}

void main(){
  // Linear gradient
  float linearGradientBottom = remap(vUv.y, 0.0, 0.2, 1.0, 0.0);
  float linearGradientTop = remap(vUv.y, 0.8, 1.0, 0.0, 1.0);
  linearGradientTop = clamp(linearGradientTop, 0.0, 1.0);
  linearGradientBottom = clamp(linearGradientBottom, 0.0, 1.0);
  float strength = linearGradientTop + linearGradientBottom;
  strength = clamp(strength, 0.0, 1.0);

  // Apply texture
  vec4 textureColor = texture2D(tDiffuse, vUv);
  vec3 finalColor = mix(textureColor.rgb, uFillColor, strength);

  // FINAL COLOR
  gl_FragColor = vec4(finalColor, textureColor.a);
}`;

const NoiseShader = {
  uniforms: {
    tDiffuse: { value: null },
    uFillColor: { value: null as Color | null },
  },
  vertexShader: PPnoiseVertexShader,
  fragmentShader: PPnoiseFragmentShader,
};

export class PostProcessing {
  experience: Experience;
  scene: Experience["scene"];
  camera: Experience["camera"];
  renderer: Experience["renderer"];
  sizes: Experience["sizes"];
  composer: EffectComposer;
  clearPass: ClearPass;
  renderPass: RenderPass;
  noisePass: ShaderPass;

  constructor(experience: Experience) {
    this.experience = experience;
    this.scene = this.experience.scene;
    this.camera = this.experience.camera;
    this.renderer = this.experience.renderer;
    this.sizes = this.experience.sizes;

    this.renderPass = new RenderPass(this.scene, this.camera.instance);
    this.clearPass = new ClearPass();
    this.clearPass.clearAlpha = 0;

    this.noisePass = new ShaderPass(NoiseShader);
    if (this.noisePass.material?.uniforms?.uFillColor) {
      this.noisePass.material.uniforms.uFillColor.value = new Color("#444");
    }

    this.composer = new EffectComposer(this.renderer.instance);
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.noisePass);
  }

  resize() {
    this.composer.setSize(this.sizes.width, this.sizes.height);
    this.composer.setPixelRatio(this.sizes.pixelRatio);
  }

  update() {
    this.composer.render();
  }

  dispose() {
    this.clearPass.dispose();
    this.noisePass.dispose();
    this.renderPass.dispose();
    this.composer.dispose();
  }
}
