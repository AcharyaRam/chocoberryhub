import {
  HalfFloatType,
  LinearMipmapLinearFilter,
  Matrix4,
  PerspectiveCamera,
  Plane,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  type Mesh,
  type Scene,
  type WebGLRenderer,
} from "three";

/**
 * The fruit as seen from under the surface, which is what a reflection is. Its
 * camera is framed tightly on the fruit, so a small picture is sharp enough.
 */
export class Mirror {
  readonly target: WebGLRenderTarget;
  readonly matrix = new Matrix4();
  private readonly camera = new PerspectiveCamera(16, 1, 1, 60);
  private readonly toPicture = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  private readonly surface = new Plane();
  private readonly clip = new Vector4();
  private readonly corner = new Vector4();
  private readonly up = new Vector3(0, 1, 0);
  private readonly origin = new Vector3(0, -0.02, 0);

  constructor(size: number) {
    this.target = new WebGLRenderTarget(size, size, {
      type: HalfFloatType,
      generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter,
      samples: 2,
    });
  }

  render(renderer: WebGLRenderer, scene: Scene, eye: Vector3, fruit: Vector3, pool: Mesh) {
    const { camera, clip, corner } = this;
    camera.position.set(eye.x, -eye.y, eye.z);
    camera.lookAt(fruit.x, Math.max(0.4, fruit.y + 0.1), fruit.z);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    this.matrix.copy(this.toPicture).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);

    // Cut off everything below the surface (Lengyel's oblique near plane).
    this.surface.setFromNormalAndCoplanarPoint(this.up, this.origin);
    this.surface.applyMatrix4(camera.matrixWorldInverse);
    const p = camera.projectionMatrix.elements;
    clip.set(this.surface.normal.x, this.surface.normal.y, this.surface.normal.z, this.surface.constant);
    corner.set((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    clip.multiplyScalar(2 / clip.dot(corner));
    p[2] = clip.x;
    p[6] = clip.y;
    p[10] = clip.z + 1;
    p[14] = clip.w;

    pool.visible = false;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    pool.visible = true;
  }
}
